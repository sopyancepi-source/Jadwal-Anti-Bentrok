import * as XLSX from 'xlsx';
import {
  ScheduleCell,
  SchoolClass,
  Subject,
  Teacher,
  SlotConfig,
  SCHOOL_DAYS,
  SLOT_TYPE_LABELS,
} from '../types';

export function exportScheduleToExcel(
  schedule: ScheduleCell[],
  classes: SchoolClass[],
  subjects: Subject[],
  teachers: Teacher[],
  slots: SlotConfig[],
  schoolName = 'SMP Negeri'
) {
  const wb = XLSX.utils.book_new();

  // 1. Create Sheet per Class
  classes.forEach((cls) => {
    const sheetData: (string | number)[][] = [];

    sheetData.push([`JADWAL PELAJARAN KELAS ${cls.name}`]);
    sheetData.push([schoolName]);
    sheetData.push([]); // empty row

    // Header row: Jam / Waktu | Senin | Selasa | Rabu | Kamis | Jumat | Sabtu
    const activeDays = SCHOOL_DAYS.filter((d) =>
      slots.some((s) => s.dayIndex === d.index)
    );
    const header = ['Jam / Waktu', ...activeDays.map((d) => d.name)];
    sheetData.push(header);

    // Get max slotIndex across active days
    const maxSlot = Math.max(...slots.map((s) => s.slotIndex), 0);

    for (let slotIdx = 0; slotIdx <= maxSlot; slotIdx++) {
      const sampleSlot = slots.find((s) => s.slotIndex === slotIdx);
      const timeStr = sampleSlot
        ? `Jam ke-${slotIdx + 1} (${sampleSlot.startTime}-${sampleSlot.endTime})`
        : `Jam ke-${slotIdx + 1}`;

      const row: string[] = [timeStr];

      activeDays.forEach((day) => {
        const slotCfg = slots.find(
          (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
        );

        if (!slotCfg) {
          row.push('-');
          return;
        }

        if (slotCfg.slotType !== 'kbm') {
          row.push(slotCfg.label || SLOT_TYPE_LABELS[slotCfg.slotType].label);
          return;
        }

        // Find assigned subject and teacher
        const cell = schedule.find(
          (c) =>
            c.classId === cls.id &&
            c.dayIndex === day.index &&
            c.slotIndex === slotIdx
        );

        if (cell && cell.subjectId && cell.teacherId) {
          const subj = subjects.find((s) => s.id === cell.subjectId);
          const tchr = teachers.find((t) => t.id === cell.teacherId);
          row.push(`${subj?.name || ''} (${tchr?.code || tchr?.name || ''})`);
        } else {
          row.push('- Kosong -');
        }
      });

      sheetData.push(row);
    }

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(wb, ws, `Kelas ${cls.name}`);
  });

  // 2. Create Sheet for Teacher Schedule (Jadwal Guru)
  const teacherSheetData: (string | number)[][] = [];
  teacherSheetData.push(['REKAP JADWAL MENGAJAR GURU']);
  teacherSheetData.push([schoolName]);
  teacherSheetData.push([]);

  const activeDays = SCHOOL_DAYS.filter((d) =>
    slots.some((s) => s.dayIndex === d.index)
  );
  teacherSheetData.push(['Nama Guru', 'Kode', ...activeDays.map((d) => d.name)]);

  teachers.forEach((tchr) => {
    const row: string[] = [tchr.name, tchr.code];

    activeDays.forEach((day) => {
      // Collect all classes taught by this teacher on this day
      const cells = schedule.filter(
        (c) =>
          c.teacherId === tchr.id &&
          c.dayIndex === day.index &&
          c.subjectId
      );

      if (cells.length === 0) {
        row.push('-');
      } else {
        const descList = cells.map((c) => {
          const cls = classes.find((cl) => cl.id === c.classId);
          const sbj = subjects.find((s) => s.id === c.subjectId);
          return `Jam ${c.slotIndex + 1}: ${cls?.name || ''} (${sbj?.code || ''})`;
        });
        row.push(descList.join(' | '));
      }
    });

    teacherSheetData.push(row);
  });

  const wsTeacher = XLSX.utils.aoa_to_sheet(teacherSheetData);
  XLSX.utils.book_append_sheet(wb, wsTeacher, 'Jadwal Guru');

  // Trigger download
  XLSX.writeFile(wb, `Jadwal_Pelajaran_SMP_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportBackupJSON(data: Record<string, unknown>) {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Backup_Jadwal_Pelajaran_${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
