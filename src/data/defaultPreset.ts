import { SchoolClass, Subject, Teacher, TeacherAssignment, SlotConfig, ScheduleTemplate, SCHOOL_DAYS } from '../types';

export const DEFAULT_CLASSES: SchoolClass[] = [
  { id: 'c-7a', name: '7A', grade: '7' },
  { id: 'c-7b', name: '7B', grade: '7' },
  { id: 'c-8a', name: '8A', grade: '8' },
  { id: 'c-8b', name: '8B', grade: '8' },
  { id: 'c-9a', name: '9A', grade: '9' },
  { id: 'c-9b', name: '9B', grade: '9' },
];

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 's-pai', code: 'PAI', name: 'Pendidikan Agama & Budi Pekerti', hoursPerWeek: 3, color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { id: 's-pkn', code: 'PPKN', name: 'Pendidikan Pancasila (PPKn)', hoursPerWeek: 2, color: 'bg-red-100 text-red-900 border-red-300' },
  { id: 's-indo', code: 'BIN', name: 'Bahasa Indonesia', hoursPerWeek: 6, color: 'bg-sky-100 text-sky-900 border-sky-300' },
  { id: 's-mtk', code: 'MTK', name: 'Matematika', hoursPerWeek: 5, color: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  { id: 's-ipa', code: 'IPA', name: 'Ilmu Pengetahuan Alam (IPA)', hoursPerWeek: 4, color: 'bg-green-100 text-green-900 border-green-300' },
  { id: 's-ips', code: 'IPS', name: 'Ilmu Pengetahuan Sosial (IPS)', hoursPerWeek: 4, color: 'bg-amber-100 text-amber-900 border-amber-300' },
  { id: 's-ingg', code: 'BIG', name: 'Bahasa Inggris', hoursPerWeek: 4, color: 'bg-cyan-100 text-cyan-900 border-cyan-300' },
  { id: 's-pjok', code: 'PJK', name: 'PJOK (Olahraga)', hoursPerWeek: 3, color: 'bg-orange-100 text-orange-900 border-orange-300' },
  { id: 's-sbk', code: 'SBK', name: 'Seni Budaya & Prakarya', hoursPerWeek: 2, color: 'bg-pink-100 text-pink-900 border-pink-300' },
  { id: 's-inf', code: 'INF', name: 'Informatika', hoursPerWeek: 2, color: 'bg-purple-100 text-purple-900 border-purple-300' },
  { id: 's-sunda', code: 'BSUN', name: 'Bahasa Daerah / Sunda', hoursPerWeek: 2, color: 'bg-teal-100 text-teal-900 border-teal-300' },
];

export const DEFAULT_TEACHERS: Teacher[] = [
  { id: 't-1', code: 'BUD', name: 'Budi Santoso, S.Pd.', subjectIds: ['s-mtk'], statusSatminkal: 'satminkal' },
  { id: 't-2', code: 'SIT', name: 'Siti Rahmah, M.Pd.', subjectIds: ['s-indo'], statusSatminkal: 'satminkal' },
  { id: 't-3', code: 'AHM', name: 'Drs. Ahmad Fauzi', subjectIds: ['s-pkn'], statusSatminkal: 'satminkal' },
  { id: 't-4', code: 'DEW', name: 'Dewi Kartika, S.Si.', subjectIds: ['s-ipa'], statusSatminkal: 'satminkal' },
  { id: 't-5', code: 'HER', name: 'Heri Hermawan, S.Pd.', subjectIds: ['s-ips'], statusSatminkal: 'satminkal' },
  { id: 't-6', code: 'NUR', name: 'Nurhasanah, S.Pd.', subjectIds: ['s-indo'], statusSatminkal: 'satminkal' },
  { id: 't-7', code: 'EKO', name: 'Eko Prasetyo, S.T.', subjectIds: ['s-inf'], statusSatminkal: 'satminkal' },
  { id: 't-8', code: 'RAT', name: 'Ratna Sari, M.Hum.', subjectIds: ['s-ingg'], statusSatminkal: 'satminkal' },
  { id: 't-9', code: 'AND', name: 'Andi Wijaya, S.Or.', subjectIds: ['s-pjok'], statusSatminkal: 'satminkal' },
  { id: 't-10', code: 'RIR', name: 'Ririn Anggraini, S.Sn.', subjectIds: ['s-sbk'], statusSatminkal: 'satminkal' },
  { id: 't-11', code: 'MAM', name: 'Maman Abdurrahman, S.Ag.', subjectIds: ['s-pai'], statusSatminkal: 'satminkal' },
  { id: 't-12', code: 'SRI', name: 'Sri Wahyuni, S.Pd.', subjectIds: ['s-sunda'], statusSatminkal: 'non_satminkal' },
];

// Generate teacher assignments for classes
export function getDefaultTeacherAssignments(): TeacherAssignment[] {
  const assignments: TeacherAssignment[] = [];
  let assignId = 1;

  // Grade 7 (7A, 7B)
  ['c-7a', 'c-7b'].forEach((classId) => {
    assignments.push(
      { id: `a-${assignId++}`, teacherId: 't-1', subjectId: 's-mtk', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-2', subjectId: 's-indo', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-4', subjectId: 's-ipa', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-5', subjectId: 's-ips', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-8', subjectId: 's-ingg', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-11', subjectId: 's-pai', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-3', subjectId: 's-pkn', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-9', subjectId: 's-pjok', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-10', subjectId: 's-sbk', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-7', subjectId: 's-inf', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-12', subjectId: 's-sunda', classId, targetHours: 2 }
    );
  });

  // Grade 8 (8A, 8B)
  ['c-8a', 'c-8b'].forEach((classId) => {
    assignments.push(
      { id: `a-${assignId++}`, teacherId: 't-1', subjectId: 's-mtk', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-6', subjectId: 's-indo', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-4', subjectId: 's-ipa', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-5', subjectId: 's-ips', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-8', subjectId: 's-ingg', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-11', subjectId: 's-pai', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-3', subjectId: 's-pkn', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-9', subjectId: 's-pjok', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-10', subjectId: 's-sbk', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-7', subjectId: 's-inf', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-12', subjectId: 's-sunda', classId, targetHours: 2 }
    );
  });

  // Grade 9 (9A, 9B)
  ['c-9a', 'c-9b'].forEach((classId) => {
    assignments.push(
      { id: `a-${assignId++}`, teacherId: 't-1', subjectId: 's-mtk', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-2', subjectId: 's-indo', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-4', subjectId: 's-ipa', classId, targetHours: 4 },
      { id: `a-${assignId++}`, teacherId: 't-5', subjectId: 's-ips', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-8', subjectId: 's-ingg', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-11', subjectId: 's-pai', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-3', subjectId: 's-pkn', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-9', subjectId: 's-pjok', classId, targetHours: 3 },
      { id: `a-${assignId++}`, teacherId: 't-10', subjectId: 's-sbk', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-7', subjectId: 's-inf', classId, targetHours: 2 },
      { id: `a-${assignId++}`, teacherId: 't-12', subjectId: 's-sunda', classId, targetHours: 2 }
    );
  });

  return assignments;
}

// Generate default slots for 5 school days (Senin - Jumat), 8 slots per day
export const DEFAULT_TIMES = [
  { start: '07.00', end: '07.40' }, // Slot 0
  { start: '07.40', end: '08.20' }, // Slot 1
  { start: '08.20', end: '09.00' }, // Slot 2
  { start: '09.00', end: '09.30' }, // Slot 3 - Istirahat 1
  { start: '09.30', end: '10.10' }, // Slot 4
  { start: '10.10', end: '10.50' }, // Slot 5
  { start: '10.50', end: '11.30' }, // Slot 6
  { start: '11.30', end: '12.30' }, // Slot 7 - Istirahat 2 / Ishoma
  { start: '12.30', end: '13.10' }, // Slot 8
  { start: '13.10', end: '13.50' }, // Slot 9
];

export function getDefaultSlotConfigs(): SlotConfig[] {
  const configs: SlotConfig[] = [];
  const daysToInclude = SCHOOL_DAYS.slice(0, 5); // Senin - Jumat

  daysToInclude.forEach((day) => {
    DEFAULT_TIMES.forEach((time, slotIdx) => {
      let slotType: SlotConfig['slotType'] = 'kbm';
      let label: string | undefined = undefined;

      // Slot 0 (Pagi)
      if (slotIdx === 0) {
        if (day.index === 0) {
          slotType = 'upacara';
          label = 'Upacara Bendera';
        } else if (day.index === 4) {
          slotType = 'pembiasaan';
          label = 'Jumat Bersih & Dhuha';
        } else {
          slotType = 'pembiasaan';
          label = 'Literasi & Pembiasaan';
        }
      } 
      // Slot 3 (Istirahat Pagi)
      else if (slotIdx === 3) {
        slotType = 'istirahat';
        label = 'Istirahat 1';
      }
      // Slot 7 (Istirahat Siang / Ishoma)
      else if (slotIdx === 7) {
        slotType = 'istirahat';
        label = 'Istirahat 2 / Ishoma';
      }
      // Jumat Siang (Slot 8 & 9)
      else if (day.index === 4 && slotIdx >= 8) {
        slotType = 'ekstrakurikuler';
        label = 'Ekstrakurikuler / Pramuka';
      }

      configs.push({
        dayIndex: day.index,
        slotIndex: slotIdx,
        startTime: time.start,
        endTime: time.end,
        slotType,
        label,
      });
    });
  });

  return configs;
}

export function getDefaultScheduleTemplates(): ScheduleTemplate[] {
  const standardSlots = getDefaultSlotConfigs();

  return [
    {
      id: 'tpl-reguler-40m',
      name: 'Template Standard Reguler (10 Slot - 40m)',
      description: 'Template default SMP 10 slot per hari dengan durasi KBM 40 menit & 2x istirahat.',
      jpMinutes: 40,
      dayStartTime: '07.00',
      break1Minutes: 20,
      break2Minutes: 30,
      slotsPerDay: 10,
      numDays: 5,
      slots: standardSlots,
      isDefault: true,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'tpl-merdeka-45m',
      name: 'Template Kurikulum Merdeka (8 Slot - 45m)',
      description: 'Template 8 JP per hari dengan fokus 45 menit per JP & jeda istirahat ideal.',
      jpMinutes: 45,
      dayStartTime: '07.00',
      break1Minutes: 20,
      break2Minutes: 30,
      slotsPerDay: 8,
      numDays: 5,
      slots: standardSlots.filter((s) => s.slotIndex < 8).map((s) => {
        // Adjust start/end for 45m
        let start = '07.00';
        let end = '07.45';
        if (s.slotIndex === 1) { start = '07.45'; end = '08.30'; }
        if (s.slotIndex === 2) { start = '08.30'; end = '09.15'; }
        if (s.slotIndex === 3) { start = '09.15'; end = '09.35'; } // Istirahat
        if (s.slotIndex === 4) { start = '09.35'; end = '10.20'; }
        if (s.slotIndex === 5) { start = '10.20'; end = '11.05'; }
        if (s.slotIndex === 6) { start = '11.05'; end = '11.50'; }
        if (s.slotIndex === 7) { start = '11.50'; end = '12.35'; }
        return { ...s, startTime: start, endTime: end };
      }),
      isDefault: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'tpl-ramadhan-35m',
      name: 'Template Khusus / Ramadhan (8 Slot - 35m)',
      description: 'Template waktu khusus dengan durasi 35 menit per JP untuk bulan Ramadhan/Ujian.',
      jpMinutes: 35,
      dayStartTime: '07.30',
      break1Minutes: 20,
      break2Minutes: 0,
      slotsPerDay: 8,
      numDays: 5,
      slots: standardSlots.filter((s) => s.slotIndex < 8).map((s) => {
        let start = '07.30';
        let end = '08.05';
        if (s.slotIndex === 1) { start = '08.05'; end = '08.40'; }
        if (s.slotIndex === 2) { start = '08.40'; end = '09.15'; }
        if (s.slotIndex === 3) { start = '09.15'; end = '09.35'; } // Istirahat
        if (s.slotIndex === 4) { start = '09.35'; end = '10.10'; }
        if (s.slotIndex === 5) { start = '10.10'; end = '10.45'; }
        if (s.slotIndex === 6) { start = '10.45'; end = '11.20'; }
        if (s.slotIndex === 7) { start = '11.20'; end = '11.55'; }
        return { ...s, startTime: start, endTime: end };
      }),
      isDefault: false,
      updatedAt: new Date().toISOString(),
    },
  ];
}
