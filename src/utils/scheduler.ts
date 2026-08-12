import {
  ScheduleCell,
  TeacherAssignment,
  SlotConfig,
  SchoolClass,
  Teacher,
  Subject,
  ClashWarning,
} from '../types';

export interface SubjectHourDiscrepancy {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherName?: string;
  teacherCode?: string;
  targetHours: number;
  actualHours: number;
  diff: number; // actual - target (negative = kurang, positive = kelebihan)
  status: 'kurang' | 'kelebihan' | 'pas';
}

export interface ScheduleGapWarning {
  classId: string;
  className: string;
  dayIndex: number;
  emptyKbmSlots: number[];
  description: string;
}

export interface SchedulerStats {
  totalRequiredHours: number;
  assignedHours: number;
  unassignedAssignments: { assignment: TeacherAssignment; remainingHours: number }[];
  clashes: ClashWarning[];
  discrepancies: SubjectHourDiscrepancy[];
  gaps: ScheduleGapWarning[];
}

/**
 * Finds any teacher schedule conflicts (bentrok) or invalid placements.
 */
export function findScheduleConflicts(
  schedule: ScheduleCell[],
  teachers: Teacher[],
  classes: SchoolClass[],
  slots: SlotConfig[]
): ClashWarning[] {
  const warnings: ClashWarning[] = [];

  // Group by (dayIndex, slotIndex, teacherId)
  const teacherMap = new Map<string, { classIds: string[]; cellKeys: string[] }>();

  schedule.forEach((cell) => {
    if (!cell.teacherId || !cell.subjectId) return;

    // Check if placed in non-KBM slot
    const slotCfg = slots.find(s => s.dayIndex === cell.dayIndex && s.slotIndex === cell.slotIndex);
    if (slotCfg && slotCfg.slotType !== 'kbm') {
      const cls = classes.find(c => c.id === cell.classId)?.name || cell.classId;
      const tch = teachers.find(t => t.id === cell.teacherId)?.name || cell.teacherId;
      warnings.push({
        dayIndex: cell.dayIndex,
        slotIndex: cell.slotIndex,
        teacherId: cell.teacherId,
        classIds: [cell.classId],
        description: `${tch} dijadwalkan di ${cls} pada slot non-KBM (${slotCfg.slotType.toUpperCase()})`,
      });
    }

    const key = `${cell.dayIndex}_${cell.slotIndex}_${cell.teacherId}`;
    if (!teacherMap.has(key)) {
      teacherMap.set(key, { classIds: [], cellKeys: [] });
    }
    const entry = teacherMap.get(key)!;
    entry.classIds.push(cell.classId);
  });

  // Check for duplicate teacher slots across classes
  teacherMap.forEach((entry, key) => {
    if (entry.classIds.length > 1) {
      const [dayStr, slotStr, teacherId] = key.split('_');
      const dayIndex = parseInt(dayStr, 10);
      const slotIndex = parseInt(slotStr, 10);
      const teacher = teachers.find((t) => t.id === teacherId);
      const classNames = entry.classIds
        .map((cId) => classes.find((c) => c.id === cId)?.name || cId)
        .join(' & ');

      warnings.push({
        dayIndex,
        slotIndex,
        teacherId,
        classIds: entry.classIds,
        description: `BENTROK: Guru ${teacher?.name || 'Unknown'} mengajar bersamaan di Kelas ${classNames}`,
      });
    }
  });

  return warnings;
}

/**
 * Calculates subject hour discrepancies (kurang atau kelebihan jam per kelas).
 */
export function calculateSubjectHourDiscrepancies(
  schedule: ScheduleCell[],
  assignments: TeacherAssignment[],
  subjects: Subject[],
  classes: SchoolClass[],
  teachers: Teacher[] = []
): SubjectHourDiscrepancy[] {
  const discrepancies: SubjectHourDiscrepancy[] = [];

  classes.forEach((cls) => {
    // If assignments exist for this class
    const classAssignments = assignments.filter((a) => a.classId === cls.id);

    if (classAssignments.length > 0) {
      classAssignments.forEach((asg) => {
        const sbj = subjects.find((s) => s.id === asg.subjectId);
        const tch = teachers.find((t) => t.id === asg.teacherId);
        if (!sbj) return;

        const actualHours = schedule.filter(
          (cell) => cell.classId === cls.id && cell.subjectId === sbj.id
        ).length;

        const targetHours = asg.targetHours;
        const diff = actualHours - targetHours;
        let status: 'kurang' | 'kelebihan' | 'pas' = 'pas';
        if (diff < 0) status = 'kurang';
        else if (diff > 0) status = 'kelebihan';

        discrepancies.push({
          classId: cls.id,
          className: cls.name,
          subjectId: sbj.id,
          subjectName: sbj.name,
          subjectCode: sbj.code,
          teacherName: tch?.name,
          teacherCode: tch?.code,
          targetHours,
          actualHours,
          diff,
          status,
        });
      });
    } else {
      // Fallback to subject default target hours
      subjects.forEach((sbj) => {
        const targetHours = sbj.hoursPerWeek || 0;
        if (targetHours <= 0) return;

        const actualHours = schedule.filter(
          (cell) => cell.classId === cls.id && cell.subjectId === sbj.id
        ).length;

        const diff = actualHours - targetHours;
        let status: 'kurang' | 'kelebihan' | 'pas' = 'pas';
        if (diff < 0) status = 'kurang';
        else if (diff > 0) status = 'kelebihan';

        discrepancies.push({
          classId: cls.id,
          className: cls.name,
          subjectId: sbj.id,
          subjectName: sbj.name,
          subjectCode: sbj.code,
          targetHours,
          actualHours,
          diff,
          status,
        });
      });
    }
  });

  return discrepancies;
}

/**
 * Detects middle/early empty KBM slots for any class on any day.
 * Rule: All filled KBM slots for a class on a day must start from the earliest KBM slot and be consecutive.
 * Any empty KBM slots MUST be shifted to the end of the day.
 */
export function findScheduleGaps(
  schedule: ScheduleCell[],
  classes: SchoolClass[],
  slots: SlotConfig[]
): ScheduleGapWarning[] {
  const gapWarnings: ScheduleGapWarning[] = [];

  // Group KBM slots by dayIndex
  const kbmSlotsByDay = new Map<number, number[]>();
  slots
    .filter((s) => s.slotType === 'kbm')
    .forEach((s) => {
      if (!kbmSlotsByDay.has(s.dayIndex)) {
        kbmSlotsByDay.set(s.dayIndex, []);
      }
      kbmSlotsByDay.get(s.dayIndex)!.push(s.slotIndex);
    });
  kbmSlotsByDay.forEach((list) => list.sort((a, b) => a - b));

  classes.forEach((cls) => {
    kbmSlotsByDay.forEach((kbmSlotIndexes, dayIndex) => {
      const classCells = schedule.filter(
        (cell) => cell.classId === cls.id && cell.dayIndex === dayIndex && cell.subjectId
      );

      if (classCells.length === 0) return;

      const filledSlotIndexes = classCells.map((c) => c.slotIndex).sort((a, b) => a - b);
      const maxSlot = filledSlotIndexes[filledSlotIndexes.length - 1];

      // Any KBM slot before maxSlot that is NOT filled is a gap in the middle/start
      const gaps = kbmSlotIndexes.filter(
        (slotIdx) => slotIdx <= maxSlot && !filledSlotIndexes.includes(slotIdx)
      );

      if (gaps.length > 0) {
        gapWarnings.push({
          classId: cls.id,
          className: cls.name,
          dayIndex,
          emptyKbmSlots: gaps,
          description: `Kelas ${cls.name}: Terdapat ${gaps.length} jam kosong di tengah/awal pada jam ke-${gaps.map((g) => g + 1).join(', ')}`,
        });
      }
    });
  });

  return gapWarnings;
}

/**
 * Compacts the schedule so that for every class on every day,
 * all filled lessons occupy the earliest available KBM slots,
 * shifting any empty slots to the end of the day.
 */
export function compactScheduleToStart(
  schedule: ScheduleCell[],
  classes: SchoolClass[],
  slots: SlotConfig[]
): ScheduleCell[] {
  let currentSched: ScheduleCell[] = schedule.map((c) => ({ ...c }));

  const kbmSlotsByDay = new Map<number, number[]>();
  slots
    .filter((s) => s.slotType === 'kbm')
    .forEach((s) => {
      if (!kbmSlotsByDay.has(s.dayIndex)) {
        kbmSlotsByDay.set(s.dayIndex, []);
      }
      kbmSlotsByDay.get(s.dayIndex)!.push(s.slotIndex);
    });
  kbmSlotsByDay.forEach((list) => list.sort((a, b) => a - b));

  let changed = true;
  let pass = 0;

  while (changed && pass < 15) {
    changed = false;
    pass++;

    classes.forEach((cls) => {
      kbmSlotsByDay.forEach((kbmSlotList, dayIndex) => {
        const classCells = currentSched
          .filter((c) => c.classId === cls.id && c.dayIndex === dayIndex && c.subjectId && c.teacherId)
          .sort((a, b) => a.slotIndex - b.slotIndex);

        if (classCells.length === 0) return;

        // Ideal slots are the first classCells.length KBM slots of the day
        const targetKbmSlots = kbmSlotList.slice(0, classCells.length);

        classCells.forEach((cell, idx) => {
          const targetSlotIdx = targetKbmSlots[idx];
          if (cell.slotIndex === targetSlotIdx) return; // Already in place

          // Check if teacher is free at targetSlotIdx in other classes
          const teacherOccupied = currentSched.some(
            (other) =>
              other.teacherId === cell.teacherId &&
              other.dayIndex === dayIndex &&
              other.slotIndex === targetSlotIdx &&
              other.classId !== cls.id
          );

          // Check if class itself is free at targetSlotIdx
          const classOccupied = currentSched.some(
            (other) =>
              other.classId === cls.id &&
              other.dayIndex === dayIndex &&
              other.slotIndex === targetSlotIdx &&
              other !== cell
          );

          if (!teacherOccupied && !classOccupied) {
            cell.slotIndex = targetSlotIdx;
            changed = true;
          }
        });
      });
    });
  }

  return currentSched;
}

/**
 * Calculates teaching statistics for assignments.
 */
export function calculateSchedulerStats(
  schedule: ScheduleCell[],
  assignments: TeacherAssignment[],
  teachers: Teacher[],
  classes: SchoolClass[],
  slots: SlotConfig[],
  subjects: Subject[] = []
): SchedulerStats {
  let totalRequiredHours = 0;
  let assignedHours = 0;
  const unassignedAssignments: { assignment: TeacherAssignment; remainingHours: number }[] = [];

  assignments.forEach((asg) => {
    totalRequiredHours += asg.targetHours;

    // Count how many cells match this class, teacher, subject
    const count = schedule.filter(
      (cell) =>
        cell.classId === asg.classId &&
        cell.teacherId === asg.teacherId &&
        cell.subjectId === asg.subjectId
    ).length;

    assignedHours += Math.min(count, asg.targetHours);

    if (count < asg.targetHours) {
      unassignedAssignments.push({
        assignment: asg,
        remainingHours: asg.targetHours - count,
      });
    }
  });

  const clashes = findScheduleConflicts(schedule, teachers, classes, slots);
  const discrepancies = calculateSubjectHourDiscrepancies(
    schedule,
    assignments,
    subjects,
    classes,
    teachers
  );
  const gaps = findScheduleGaps(schedule, classes, slots);

  return {
    totalRequiredHours,
    assignedHours,
    unassignedAssignments,
    clashes,
    discrepancies,
    gaps,
  };
}

/**
 * Automatically generates a clash-free (anti-bentrok) schedule using heuristic backtracking.
 */
export function generateAutomaticSchedule(
  assignments: TeacherAssignment[],
  classes: SchoolClass[],
  slots: SlotConfig[],
  preserveManualOverrides = false,
  existingSchedule: ScheduleCell[] = [],
  teachers: Teacher[] = []
): { schedule: ScheduleCell[]; stats: SchedulerStats } {
  // Extract all valid KBM slots
  const kbmSlots = slots.filter((s) => s.slotType === 'kbm');

  // Group KBM slots by dayIndex
  const slotsByDay = new Map<number, number[]>();
  kbmSlots.forEach((s) => {
    if (!slotsByDay.has(s.dayIndex)) {
      slotsByDay.set(s.dayIndex, []);
    }
    slotsByDay.get(s.dayIndex)!.push(s.slotIndex);
  });
  slotsByDay.forEach((slotList) => slotList.sort((a, b) => a - b));

  // Run multiple randomized solver attempts to find the highest score (most assigned, 0 clashes)
  let bestSchedule: ScheduleCell[] = [];
  let bestScore = -1;

  const ATTEMPTS = 40;

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const candidateSchedule: ScheduleCell[] = [];

    // Pre-populate manual overrides if preserved
    if (preserveManualOverrides) {
      existingSchedule.forEach((cell) => {
        if (cell.isManualOverride && cell.subjectId && cell.teacherId) {
          candidateSchedule.push({ ...cell });
        }
      });
    }

    // Prepare assignment requirements for each class
    // Break total target hours into block sizes: e.g. 4 -> [2, 2], 3 -> [2, 1], 2 -> [2]
    interface TeachingBlock {
      assignmentId: string;
      classId: string;
      teacherId: string;
      subjectId: string;
      blockSize: number;
    }

    const blocksToPlace: TeachingBlock[] = [];

    // Calculate remaining hours needed per assignment
    assignments.forEach((asg) => {
      let alreadyPlaced = 0;
      if (preserveManualOverrides) {
        alreadyPlaced = candidateSchedule.filter(
          (c) =>
            c.classId === asg.classId &&
            c.teacherId === asg.teacherId &&
            c.subjectId === asg.subjectId
        ).length;
      }

      let remaining = asg.targetHours - alreadyPlaced;
      while (remaining > 0) {
        let size = 1;
        if (remaining >= 3 && Math.random() > 0.4) {
          size = 2; // prefer 2 JP blocks
        } else if (remaining >= 2) {
          size = 2;
        } else {
          size = 1;
        }
        remaining -= size;
        blocksToPlace.push({
          assignmentId: asg.id,
          classId: asg.classId,
          teacherId: asg.teacherId,
          subjectId: asg.subjectId,
          blockSize: size,
        });
      }
    });

    // Sort blocks:
    // 1. Blocks with larger size first
    // 2. Teachers who teach the most total blocks across all classes (harder to schedule)
    const teacherLoadMap = new Map<string, number>();
    blocksToPlace.forEach((b) => {
      teacherLoadMap.set(b.teacherId, (teacherLoadMap.get(b.teacherId) || 0) + b.blockSize);
    });

    // Shuffle slightly for randomness across attempts
    blocksToPlace.sort((a, b) => {
      if (b.blockSize !== a.blockSize) return b.blockSize - a.blockSize;
      const loadA = teacherLoadMap.get(a.teacherId) || 0;
      const loadB = teacherLoadMap.get(b.teacherId) || 0;
      if (loadB !== loadA) return loadB - loadA;
      return Math.random() - 0.5;
    });

    // Helper functions for candidate schedule
    const isClassFree = (classId: string, day: number, slot: number) => {
      return !candidateSchedule.some(
        (c) => c.classId === classId && c.dayIndex === day && c.slotIndex === slot
      );
    };

    const isTeacherFree = (teacherId: string, day: number, slot: number) => {
      return !candidateSchedule.some(
        (c) => c.teacherId === teacherId && c.dayIndex === day && c.slotIndex === slot
      );
    };

    const countClassSubjectOnDay = (classId: string, subjectId: string, day: number) => {
      return candidateSchedule.filter(
        (c) => c.classId === classId && c.subjectId === subjectId && c.dayIndex === day
      ).length;
    };

    // Try to place each block
    for (const block of blocksToPlace) {
      let placed = false;

      // Available days
      const days = Array.from(slotsByDay.keys());
      // Randomize day order per block to distribute evenly
      if (attempt > 0) {
        days.sort(() => Math.random() - 0.5);
      }

      const teacherObj = teachers.find((t) => t.id === block.teacherId);
      const isNonSatminkal = teacherObj?.statusSatminkal === 'non_satminkal';

      // First try: place block in consecutive slots on a day where subject isn't taught yet
      for (const dayIndex of days) {
        if (placed) break;
        if (countClassSubjectOnDay(block.classId, block.subjectId, dayIndex) > 0) {
          continue; // spread across days
        }

        const availableSlots = slotsByDay.get(dayIndex) || [];
        const maxStart = availableSlots.length - block.blockSize;
        if (maxStart < 0) continue;

        const startIndices: number[] = [];
        if (isNonSatminkal) {
          for (let i = maxStart; i >= 0; i--) startIndices.push(i);
        } else {
          for (let i = 0; i <= maxStart; i++) startIndices.push(i);
        }

        for (const i of startIndices) {
          let canFit = true;
          for (let b = 0; b < block.blockSize; b++) {
            const slotIndex = availableSlots[i + b];
            // Must be consecutive slotIndex if blockSize > 1
            if (b > 0 && availableSlots[i + b] !== availableSlots[i + b - 1] + 1) {
              canFit = false;
              break;
            }
            if (!isClassFree(block.classId, dayIndex, slotIndex) || !isTeacherFree(block.teacherId, dayIndex, slotIndex)) {
              canFit = false;
              break;
            }
          }

          if (canFit) {
            for (let b = 0; b < block.blockSize; b++) {
              const slotIndex = availableSlots[i + b];
              candidateSchedule.push({
                classId: block.classId,
                dayIndex,
                slotIndex,
                subjectId: block.subjectId,
                teacherId: block.teacherId,
              });
            }
            placed = true;
            break;
          }
        }
      }

      // Fallback 1: Allow same day if consecutive slots are available
      if (!placed) {
        for (const dayIndex of days) {
          if (placed) break;
          const availableSlots = slotsByDay.get(dayIndex) || [];
          for (let i = 0; i <= availableSlots.length - block.blockSize; i++) {
            let canFit = true;
            for (let b = 0; b < block.blockSize; b++) {
              const slotIndex = availableSlots[i + b];
              if (b > 0 && availableSlots[i + b] !== availableSlots[i + b - 1] + 1) {
                canFit = false;
                break;
              }
              if (!isClassFree(block.classId, dayIndex, slotIndex) || !isTeacherFree(block.teacherId, dayIndex, slotIndex)) {
                canFit = false;
                break;
              }
            }

            if (canFit) {
              for (let b = 0; b < block.blockSize; b++) {
                const slotIndex = availableSlots[i + b];
                candidateSchedule.push({
                  classId: block.classId,
                  dayIndex,
                  slotIndex,
                  subjectId: block.subjectId,
                  teacherId: block.teacherId,
                });
              }
              placed = true;
              break;
            }
          }
        }
      }

      // Fallback 2: Break block into single JP slots
      if (!placed && block.blockSize > 1) {
        for (let b = 0; b < block.blockSize; b++) {
          let singlePlaced = false;
          for (const dayIndex of days) {
            if (singlePlaced) break;
            const availableSlots = slotsByDay.get(dayIndex) || [];
            for (const slotIndex of availableSlots) {
              if (isClassFree(block.classId, dayIndex, slotIndex) && isTeacherFree(block.teacherId, dayIndex, slotIndex)) {
                candidateSchedule.push({
                  classId: block.classId,
                  dayIndex,
                  slotIndex,
                  subjectId: block.subjectId,
                  teacherId: block.teacherId,
                });
                singlePlaced = true;
                break;
              }
            }
          }
        }
      }
    }

    // Compact candidate schedule so empty slots move to the end of the day
    const compactedCandidate = compactScheduleToStart(candidateSchedule, classes, slots);

    // Evaluate candidate schedule
    const clashes = findScheduleConflicts(compactedCandidate, [], classes, slots);
    const gaps = findScheduleGaps(compactedCandidate, classes, slots);
    const totalGaps = gaps.reduce((acc, g) => acc + g.emptyKbmSlots.length, 0);
    const assignedCount = compactedCandidate.length;

    // Score formula: assigned hours * 10 - (clashes * 1000) - (totalGaps * 50)
    const score = assignedCount * 10 - clashes.length * 1000 - totalGaps * 50;

    if (score > bestScore) {
      bestScore = score;
      bestSchedule = compactedCandidate;
      if (
        clashes.length === 0 &&
        totalGaps === 0 &&
        assignedCount >= assignments.reduce((acc, a) => acc + a.targetHours, 0)
      ) {
        // Perfect schedule found! Break early!
        break;
      }
    }
  }

  // Calculate final stats
  const dummyTeachers = Array.from(new Set(assignments.map(a => a.teacherId))).map(id => ({ id, name: id, code: id }));
  const stats = calculateSchedulerStats(bestSchedule, assignments, dummyTeachers, classes, slots);

  return {
    schedule: bestSchedule,
    stats,
  };
}
