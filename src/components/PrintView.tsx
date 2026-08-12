import React from 'react';
import {
  ScheduleCell,
  SchoolClass,
  Subject,
  Teacher,
  SlotConfig,
  SCHOOL_DAYS,
  SLOT_TYPE_LABELS,
} from '../types';

interface PrintViewProps {
  schedule: ScheduleCell[];
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  slots: SlotConfig[];
  schoolName?: string;
  academicYear?: string;
}

export const PrintView: React.FC<PrintViewProps> = ({
  schedule,
  classes,
  subjects,
  teachers,
  slots,
  schoolName = 'SMP NEGERI INDONESIA',
  academicYear = '2026/2027',
}) => {
  const activeDays = SCHOOL_DAYS.filter((d) =>
    slots.some((s) => s.dayIndex === d.index)
  );
  const maxSlot = Math.max(...slots.map((s) => s.slotIndex), -1) + 1 || 8;

  return (
    <div className="hidden print:block print:p-0 text-black font-sans">
      <style>{`
        @page {
          size: A4 portrait;
          margin: 12mm;
        }
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .page-break {
            page-break-after: always;
          }
        }
      `}</style>

      {/* Render 1 Page per Class */}
      {classes.map((cls) => (
        <div key={cls.id} className="page-break p-4 bg-white text-black min-h-screen">
          {/* School Header */}
          <div className="border-b-2 border-black pb-3 mb-4 text-center">
            <h1 className="text-xl font-bold uppercase tracking-wide">{schoolName}</h1>
            <h2 className="text-sm font-semibold uppercase text-gray-800">
              JADWAL PELAJARAN KELAS {cls.name} (TINGKAT {cls.grade})
            </h2>
            <p className="text-xs text-gray-600">Tahun Ajaran {academicYear}</p>
          </div>

          {/* Table */}
          <table className="w-full text-left text-xs border-collapse border border-black">
            <thead>
              <tr className="bg-gray-200 border-b border-black text-center font-bold">
                <th className="p-2 border-r border-black w-24">Jam ke / Waktu</th>
                {activeDays.map((d) => (
                  <th key={d.index} className="p-2 border-r border-black">
                    {d.name.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: maxSlot }).map((_, slotIdx) => {
                const sampleSlot = slots.find((s) => s.slotIndex === slotIdx);

                return (
                  <tr key={slotIdx} className="border-b border-black text-center">
                    <td className="p-2 font-bold border-r border-black bg-gray-50">
                      <div>Jam ke-{slotIdx + 1}</div>
                      <div className="text-[10px] font-normal font-mono">
                        {sampleSlot ? `${sampleSlot.startTime}-${sampleSlot.endTime}` : ''}
                      </div>
                    </td>

                    {activeDays.map((day) => {
                      const slotCfg = slots.find(
                        (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
                      );

                      if (slotCfg && slotCfg.slotType !== 'kbm') {
                        return (
                          <td
                            key={day.index}
                            className="p-2 border-r border-black bg-gray-100 font-bold uppercase text-[10px]"
                          >
                            {slotCfg.label || SLOT_TYPE_LABELS[slotCfg.slotType].label}
                          </td>
                        );
                      }

                      const cell = schedule.find(
                        (c) =>
                          c.classId === cls.id &&
                          c.dayIndex === day.index &&
                          c.slotIndex === slotIdx
                      );

                      const subject = subjects.find((s) => s.id === cell?.subjectId);
                      const teacher = teachers.find((t) => t.id === cell?.teacherId);

                      return (
                        <td key={day.index} className="p-2 border-r border-black">
                          {cell && subject && teacher ? (
                            <div>
                              <div className="font-bold text-xs">{subject.name}</div>
                              <div className="text-[10px] text-gray-700 font-medium">
                                Guru: {teacher.name} ({teacher.code})
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Signatures */}
          <div className="mt-12 flex justify-between text-xs px-8">
            <div className="text-center">
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala Sekolah</p>
              <div className="h-16"></div>
              <p className="font-bold underline">_________________________</p>
              <p>NIP. .........................................</p>
            </div>

            <div className="text-center">
              <p>Waka Kurikulum,</p>
              <p className="font-bold">Penyusun Jadwal</p>
              <div className="h-16"></div>
              <p className="font-bold underline">_________________________</p>
              <p>NIP. .........................................</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
