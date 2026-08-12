export type GradeLevel = '7' | '8' | '9';

export type SlotType = 'upacara' | 'pembiasaan' | 'kbm' | 'istirahat' | 'ekstrakurikuler' | 'kosong';

export interface SchoolClass {
  id: string;
  name: string; // e.g. "7A", "8B"
  grade: GradeLevel;
  templateId?: string; // ID template jadwal waktu yang digunakan kelas ini
}

export interface ScheduleTemplate {
  id: string;
  name: string;
  description?: string;
  jpMinutes: number; // e.g. 40
  dayStartTime: string; // e.g. "07.00"
  break1Minutes: number; // e.g. 20
  break2Minutes: number; // e.g. 30
  slotsPerDay: number; // e.g. 10
  numDays: number; // e.g. 5
  slots: SlotConfig[];
  updatedAt?: string;
  isDefault?: boolean;
}

export interface Subject {
  id: string;
  code: string; // e.g. "MTK", "BIN"
  name: string; // e.g. "Matematika"
  color: string; // e.g. "bg-blue-100 text-blue-800 border-blue-300"
  hoursPerWeek?: number; // Target jam per minggu (JP)
}

export interface Teacher {
  id: string;
  code: string; // e.g. "BUD", "AHM"
  name: string; // e.g. "Drs. Ahmad, M.Pd."
  title?: string;
  maxHoursPerWeek?: number;
  subjectIds?: string[]; // Subject IDs taught by this teacher
  statusSatminkal?: 'satminkal' | 'non_satminkal'; // Status Satminkal / Non Satminkal
}

export interface TeacherAssignment {
  id: string;
  teacherId: string;
  subjectId: string;
  classId: string;
  targetHours: number; // e.g. 4 JP per week
}

export interface SlotConfig {
  dayIndex: number; // 0 = Senin, 1 = Selasa, etc.
  slotIndex: number; // 0, 1, 2, ...
  startTime: string; // e.g. "07.00"
  endTime: string;   // e.g. "07.40"
  slotType: SlotType;
  label?: string; // Optional label like "Upacara Bendera"
}

export interface ScheduleCell {
  classId: string;
  dayIndex: number;
  slotIndex: number;
  subjectId?: string;
  teacherId?: string;
  isManualOverride?: boolean;
}

export interface ClashWarning {
  dayIndex: number;
  slotIndex: number;
  teacherId: string;
  classIds: string[];
  description: string;
}

export interface DayInfo {
  index: number;
  name: string; // "Senin", "Selasa", ...
  shortName: string; // "Sen", "Sel", ...
}

export const SCHOOL_DAYS: DayInfo[] = [
  { index: 0, name: 'Senin', shortName: 'Sen' },
  { index: 1, name: 'Selasa', shortName: 'Sel' },
  { index: 2, name: 'Rabu', shortName: 'Rab' },
  { index: 3, name: 'Kamis', shortName: 'Kam' },
  { index: 4, name: 'Jumat', shortName: 'Jum' },
  { index: 5, name: 'Sabtu', shortName: 'Sab' },
];

export const SLOT_TYPE_LABELS: Record<SlotType, { label: string; description: string; badgeClass: string; icon: string }> = {
  upacara: {
    label: 'Upacara',
    description: 'Upacara bendera / apel pagi',
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    icon: '🇮🇩',
  },
  pembiasaan: {
    label: 'Pembiasaan',
    description: 'Literasi, Tadarus, Dhuha, Senam',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
    icon: '🤲',
  },
  kbm: {
    label: 'Belajar Mengajar (KBM)',
    description: 'Slot mata pelajaran reguler',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: '📚',
  },
  istirahat: {
    label: 'Istirahat',
    description: 'Jam istirahat siswa & guru',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    icon: '☕',
  },
  ekstrakurikuler: {
    label: 'Kegiatan Ekstrakurikuler',
    description: 'Ekstra / P5 / Kokurikuler',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    icon: '🏆',
  },
  kosong: {
    label: 'Kosong',
    description: 'Slot kosong / Tanpa kegiatan (Libur)',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
    icon: '⚪',
  },
};
