import React, { useState } from 'react';
import {
  ScheduleCell,
  SchoolClass,
  Subject,
  Teacher,
  TeacherAssignment,
  SlotConfig,
  SCHOOL_DAYS,
  SLOT_TYPE_LABELS,
  ClashWarning,
} from '../../types';
import { SlotEditModal } from './SlotEditModal';
import { Calendar, Users, User, Grid, Edit3, AlertTriangle, CheckCircle, Info, Sliders, Layers, Check } from 'lucide-react';
import { ScheduleTemplate } from '../../types';

interface ScheduleViewProps {
  schedule: ScheduleCell[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleCell[]>>;
  classes: SchoolClass[];
  setClasses: React.Dispatch<React.SetStateAction<SchoolClass[]>>;
  subjects: Subject[];
  teachers: Teacher[];
  assignments: TeacherAssignment[];
  slots: SlotConfig[];
  templates: ScheduleTemplate[];
  activeTemplateId: string;
  setActiveTemplateId: (id: string) => void;
  clashes: ClashWarning[];
  numDays: number;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  setSchedule,
  classes,
  setClasses,
  subjects,
  teachers,
  assignments,
  slots,
  templates,
  activeTemplateId,
  setActiveTemplateId,
  clashes,
  numDays,
}) => {
  const [viewMode, setViewMode] = useState<'class' | 'teacher' | 'master'>('class');

  // Selected filters
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || '');

  // Edit Modal State
  const [editingSlot, setEditingSlot] = useState<{
    dayIndex: number;
    slotIndex: number;
    targetClass: SchoolClass;
  } | null>(null);

  const activeDays = SCHOOL_DAYS.slice(0, numDays);
  const maxSlot = Math.max(...slots.map((s) => s.slotIndex), -1) + 1 || 8;

  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const currentTeacher = teachers.find((t) => t.id === selectedTeacherId) || teachers[0];

  // Active template for current class
  const classTemplateId = currentClass?.templateId || activeTemplateId;
  const currentClassTemplate = templates.find((t) => t.id === classTemplateId) || templates[0];
  const classSlots = currentClassTemplate?.slots && currentClassTemplate.slots.length > 0 ? currentClassTemplate.slots : slots;
  const classMaxSlots = Math.max(...classSlots.map((s) => s.slotIndex), -1) + 1 || maxSlot;

  // Handlers for template assignment
  const handleAssignTemplateToClass = (classId: string, templateId: string) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, templateId } : c))
    );
  };

  const handleApplyTemplateToAllClasses = (templateId: string) => {
    setActiveTemplateId(templateId);
    setClasses((prev) => prev.map((c) => ({ ...c, templateId })));
  };

  // Helper to save manual edit
  const handleSaveCell = (updatedCell: ScheduleCell) => {
    setSchedule((prev) => {
      const filtered = prev.filter(
        (c) =>
          !(
            c.classId === updatedCell.classId &&
            c.dayIndex === updatedCell.dayIndex &&
            c.slotIndex === updatedCell.slotIndex
          )
      );
      if (updatedCell.subjectId && updatedCell.teacherId) {
        return [...filtered, updatedCell];
      }
      return filtered;
    });
  };

  const handleClearCell = (classId: string, dayIndex: number, slotIndex: number) => {
    setSchedule((prev) =>
      prev.filter(
        (c) => !(c.classId === classId && c.dayIndex === dayIndex && c.slotIndex === slotIndex)
      )
    );
  };

  // Helper to check if cell has clash
  const isCellClashing = (classId: string, dayIndex: number, slotIndex: number) => {
    return clashes.some(
      (c) => c.dayIndex === dayIndex && c.slotIndex === slotIndex && c.classIds.includes(classId)
    );
  };

  return (
    <div className="space-y-6">
      
      {/* View Switcher Header */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Switcher Buttons */}
        <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-xl">
          <button
            onClick={() => setViewMode('class')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'class'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Jadwal per Kelas</span>
          </button>

          <button
            onClick={() => setViewMode('teacher')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'teacher'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 text-indigo-600" />
            <span>Jadwal per Guru</span>
          </button>

          <button
            onClick={() => setViewMode('master')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'master'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="w-4 h-4 text-indigo-600" />
            <span>Matriks Semua Kelas</span>
          </button>
        </div>

        {/* Filters based on view mode */}
        {viewMode === 'class' && (
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-bold text-slate-500 uppercase">Kelas:</span>
            <div className="flex items-center space-x-1.5">
              {classes.map((cls) => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedClassId === cls.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Kelas {cls.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'teacher' && (
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Pilih Guru:</span>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="text-xs font-bold rounded-xl border border-slate-300 p-2 bg-slate-50 focus:bg-white"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.code}] {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

      </div>

      {/* 1. VIEW PER KELAS */}
      {viewMode === 'class' && currentClass && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4 overflow-x-auto">
          {/* Header Title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Jadwal Pelajaran Kelas {currentClass.name} (Tingkat {currentClass.grade})
              </h2>
              <p className="text-xs text-slate-500">Klik slot mana saja untuk mengedit guru dan pelajaran secara manual.</p>
            </div>
          </div>

          {/* Template Selection Bar for this Class */}
          <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 p-3.5 rounded-2xl border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-xs shrink-0">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                  <span>Template Waktu Kelas {currentClass.name}:</span>
                  <span className="text-indigo-700 font-extrabold bg-white px-2 py-0.5 rounded-md border border-indigo-200 shadow-2xs">
                    {currentClassTemplate?.name || 'Template Standard'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {currentClassTemplate?.description || 'Menggunakan slot waktu default sekolah.'} (Durasi 1 JP: {currentClassTemplate?.jpMinutes || 40}m, {classMaxSlots} Slot per Hari)
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
              <select
                value={currentClass.templateId || activeTemplateId}
                onChange={(e) => handleAssignTemplateToClass(currentClass.id, e.target.value)}
                className="text-xs font-bold rounded-xl border border-indigo-300 p-2 bg-white text-indigo-950 focus:ring-2 focus:ring-indigo-500 shadow-2xs"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    📌 {tpl.name} ({tpl.jpMinutes}m - {tpl.slotsPerDay || 8} Slot)
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleApplyTemplateToAllClasses(currentClass.templateId || activeTemplateId)}
                className="text-[11px] font-bold bg-white hover:bg-indigo-100 text-indigo-900 border border-indigo-300 px-3 py-2 rounded-xl transition-all shadow-2xs cursor-pointer shrink-0"
                title="Terapkan template waktu ini ke semua kelas di sekolah"
              >
                Terapkan ke Semua Kelas
              </button>
            </div>
          </div>

          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-xs font-bold border-b border-slate-200">
                <th className="p-3 w-32 border-r border-slate-200">Jam / Waktu</th>
                {activeDays.map((day) => (
                  <th key={day.index} className="p-3 text-center border-r border-slate-200">
                    {day.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {Array.from({ length: classMaxSlots }).map((_, slotIdx) => {
                const sampleSlot = classSlots.find((s) => s.slotIndex === slotIdx);

                return (
                  <tr key={slotIdx} className="hover:bg-slate-50/50">
                    {/* Slot Header */}
                    <td className="p-3 font-bold text-slate-800 border-r border-slate-200 bg-slate-50/50">
                      <div>Jam ke-{slotIdx + 1}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">
                        {sampleSlot ? `${sampleSlot.startTime} - ${sampleSlot.endTime}` : ''}
                      </div>
                    </td>

                    {/* Days */}
                    {activeDays.map((day) => {
                      const slotCfg = classSlots.find(
                        (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
                      );

                      const slotType = slotCfg?.slotType || 'kbm';
                      const isKbm = slotType === 'kbm';

                      // Find scheduled cell for this class
                      const cell = schedule.find(
                        (c) =>
                          c.classId === currentClass.id &&
                          c.dayIndex === day.index &&
                          c.slotIndex === slotIdx
                      );

                      const subject = subjects.find((s) => s.id === cell?.subjectId);
                      const teacher = teachers.find((t) => t.id === cell?.teacherId);
                      const hasClash = isCellClashing(currentClass.id, day.index, slotIdx);

                      if (!isKbm) {
                        const meta = SLOT_TYPE_LABELS[slotType];
                        return (
                          <td
                            key={day.index}
                            className="p-2 border-r border-slate-200 bg-slate-50/40 text-center"
                          >
                            <div className={`p-2 rounded-xl text-center font-semibold ${meta.badgeClass}`}>
                              <span>{meta.icon}</span>{' '}
                              <span className="text-[11px]">{slotCfg?.label || meta.label}</span>
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={day.index} className="p-2 border-r border-slate-200">
                          <button
                            onClick={() =>
                              setEditingSlot({
                                dayIndex: day.index,
                                slotIndex: slotIdx,
                                targetClass: currentClass,
                              })
                            }
                            className={`w-full p-2.5 rounded-xl border text-left transition-all relative group shadow-2xs hover:shadow-md ${
                              hasClash
                                ? 'bg-red-100 border-red-400 text-red-900 ring-2 ring-red-400 animate-pulse'
                                : cell && subject
                                ? `${subject.color} hover:brightness-95`
                                : 'bg-slate-50 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30'
                            }`}
                          >
                            {cell && subject && teacher ? (
                              <div>
                                <div className="font-bold text-xs flex items-center justify-between">
                                  <span>{subject.name}</span>
                                  {hasClash && (
                                    <AlertTriangle className="w-4 h-4 text-red-600 animate-bounce" />
                                  )}
                                </div>
                                <div className="text-[11px] opacity-80 mt-1 flex items-center justify-between">
                                  <span>Guru: {teacher.name}</span>
                                  <span className="font-mono font-bold bg-black/10 px-1 rounded">
                                    {teacher.code}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-2 text-slate-400 font-medium text-[11px] group-hover:text-indigo-600 flex items-center justify-center space-x-1">
                                <Edit3 className="w-3 h-3" />
                                <span>+ Isi Pelajaran</span>
                              </div>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Class Subject Hours Audit Breakdown */}
          {(() => {
            const currentClassAssignments = assignments.filter((a) => a.classId === currentClass.id);
            const classSubjectStats = subjects
              .map((sbj) => {
                const asg = currentClassAssignments.find((a) => a.subjectId === sbj.id);
                const teacher = asg ? teachers.find((t) => t.id === asg.teacherId) : null;
                const targetHours = asg ? asg.targetHours : (sbj.hoursPerWeek || 0);
                const actualHours = schedule.filter(
                  (cell) => cell.classId === currentClass.id && cell.subjectId === sbj.id
                ).length;
                const diff = actualHours - targetHours;
                return {
                  subject: sbj,
                  teacher,
                  targetHours,
                  actualHours,
                  diff,
                  status: diff < 0 ? 'kurang' : diff > 0 ? 'kelebihan' : 'pas',
                };
              })
              .filter((item) => item.targetHours > 0 || item.actualHours > 0);

            const kurangCount = classSubjectStats.filter((s) => s.status === 'kurang').length;
            const kelebihanCount = classSubjectStats.filter((s) => s.status === 'kelebihan').length;
            const pasCount = classSubjectStats.filter((s) => s.status === 'pas').length;

            return (
              <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <span>📊 Analisis Pemenuhan Jam Pelajaran Kelas {currentClass.name}</span>
                      <span className="text-xs font-normal text-slate-500">
                        (Berdasarkan Data Dasar Guru & Mapel)
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Membandingkan jumlah jam terpasang di jadwal dengan target JP per minggu.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] font-bold flex-wrap gap-y-1">
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-300 rounded-lg shadow-2xs">
                      📉 Kurang: {kurangCount} Mapel
                    </span>
                    <span className="px-2.5 py-1 bg-purple-50 text-purple-900 border border-purple-300 rounded-lg shadow-2xs">
                      📈 Kelebihan: {kelebihanCount} Mapel
                    </span>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-lg shadow-2xs">
                      ✅ Pas: {pasCount} Mapel
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {classSubjectStats.map((st) => {
                    const pct = Math.min(
                      Math.round((st.actualHours / (st.targetHours || 1)) * 100),
                      200
                    );
                    return (
                      <div
                        key={st.subject.id}
                        className={`p-3 rounded-xl border space-y-2 transition-all shadow-2xs ${
                          st.status === 'kurang'
                            ? 'bg-amber-50/70 border-amber-300'
                            : st.status === 'kelebihan'
                            ? 'bg-purple-50/70 border-purple-300'
                            : 'bg-slate-50/70 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-xs text-slate-800 flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${st.subject.color}`}
                              >
                                {st.subject.code}
                              </span>
                              <span className="truncate max-w-[130px]">{st.subject.name}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Guru:{' '}
                              <span className="font-semibold text-slate-700">
                                {st.teacher?.name || 'Belum Ditentukan'}
                              </span>
                            </div>
                          </div>

                          {st.status === 'kurang' && (
                            <span className="bg-amber-200 text-amber-950 border border-amber-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap shadow-2xs">
                              ⚠️ Kurang {Math.abs(st.diff)} JP
                            </span>
                          )}
                          {st.status === 'kelebihan' && (
                            <span className="bg-purple-200 text-purple-950 border border-purple-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap shadow-2xs">
                              🚨 Kelebihan {st.diff} JP
                            </span>
                          )}
                          {st.status === 'pas' && (
                            <span className="bg-emerald-200 text-emerald-950 border border-emerald-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap shadow-2xs">
                              ✅ Pas ({st.actualHours}/{st.targetHours} JP)
                            </span>
                          )}
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold text-slate-600">
                            <span>Terjadwal: {st.actualHours} JP</span>
                            <span>Target Data Dasar: {st.targetHours} JP</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                st.status === 'kurang'
                                  ? 'bg-amber-500'
                                  : st.status === 'kelebihan'
                                  ? 'bg-purple-600'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 2. VIEW PER GURU */}
      {viewMode === 'teacher' && currentTeacher && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span>Jadwal Mengajar: {currentTeacher.name}</span>
                <span className="bg-indigo-100 text-indigo-800 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                  Kode: {currentTeacher.code}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Total Mengajar:{' '}
                <span className="font-bold text-indigo-600">
                  {
                    schedule.filter((c) => c.teacherId === currentTeacher.id && c.subjectId)
                      .length
                  }{' '}
                  JP
                </span>{' '}
                per minggu
              </p>
            </div>
          </div>

          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-xs font-bold border-b border-slate-200">
                <th className="p-3 w-32 border-r border-slate-200">Jam / Waktu</th>
                {activeDays.map((day) => (
                  <th key={day.index} className="p-3 text-center border-r border-slate-200">
                    {day.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {Array.from({ length: maxSlot }).map((_, slotIdx) => {
                const sampleSlot = slots.find((s) => s.slotIndex === slotIdx);

                return (
                  <tr key={slotIdx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-800 border-r border-slate-200 bg-slate-50/50">
                      <div>Jam ke-{slotIdx + 1}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">
                        {sampleSlot ? `${sampleSlot.startTime} - ${sampleSlot.endTime}` : ''}
                      </div>
                    </td>

                    {activeDays.map((day) => {
                      const slotCfg = slots.find(
                        (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
                      );

                      if (slotCfg && slotCfg.slotType !== 'kbm') {
                        const meta = SLOT_TYPE_LABELS[slotCfg.slotType];
                        return (
                          <td
                            key={day.index}
                            className="p-2 border-r border-slate-200 bg-slate-50/40 text-center"
                          >
                            <div className={`p-1.5 rounded-lg text-center font-medium ${meta.badgeClass}`}>
                              <span>{meta.icon}</span>{' '}
                              <span className="text-[10px]">{slotCfg.label || meta.label}</span>
                            </div>
                          </td>
                        );
                      }

                      // Find cells where this teacher is scheduled
                      const teacherCells = schedule.filter(
                        (c) =>
                          c.teacherId === currentTeacher.id &&
                          c.dayIndex === day.index &&
                          c.slotIndex === slotIdx &&
                          c.subjectId
                      );

                      const hasClash = teacherCells.length > 1;

                      if (teacherCells.length === 0) {
                        return (
                          <td
                            key={day.index}
                            className="p-2 border-r border-slate-200 text-center text-slate-300 font-mono text-[11px]"
                          >
                            -
                          </td>
                        );
                      }

                      return (
                        <td key={day.index} className="p-2 border-r border-slate-200">
                          <div
                            className={`p-2 rounded-xl text-center font-bold border shadow-xs ${
                              hasClash
                                ? 'bg-red-100 border-red-400 text-red-900 animate-pulse'
                                : 'bg-indigo-100 border-indigo-300 text-indigo-900'
                            }`}
                          >
                            {teacherCells.map((tc, idx) => {
                              const cls = classes.find((c) => c.id === tc.classId);
                              const sbj = subjects.find((s) => s.id === tc.subjectId);

                              return (
                                <div key={idx} className="my-0.5">
                                  <div className="text-xs">Kelas {cls?.name}</div>
                                  <div className="text-[10px] opacity-80">{sbj?.name}</div>
                                </div>
                              );
                            })}
                            {hasClash && (
                              <div className="text-[10px] font-bold text-red-700 mt-1">
                                ⚠️ BENTROK GURU!
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Teacher Subject Hours Audit Breakdown */}
          {(() => {
            const teacherAssignments = assignments.filter((a) => a.teacherId === currentTeacher.id);
            if (teacherAssignments.length === 0) return null;

            const teacherStats = teacherAssignments.map((asg) => {
              const cls = classes.find((c) => c.id === asg.classId);
              const sbj = subjects.find((s) => s.id === asg.subjectId);
              const actualHours = schedule.filter(
                (c) =>
                  c.classId === asg.classId &&
                  c.teacherId === currentTeacher.id &&
                  c.subjectId === asg.subjectId
              ).length;
              const diff = actualHours - asg.targetHours;
              return {
                asg,
                cls,
                sbj,
                targetHours: asg.targetHours,
                actualHours,
                diff,
                status: diff < 0 ? 'kurang' : diff > 0 ? 'kelebihan' : 'pas',
              };
            });

            return (
              <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <span>📊 Analisis Alokasi Jam Mengajar {currentTeacher.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Membandingkan jam terpasang di jadwal dengan target data pengampuan guru per kelas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {teacherStats.map((st, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border space-y-1.5 shadow-2xs ${
                        st.status === 'kurang'
                          ? 'bg-amber-50/70 border-amber-300'
                          : st.status === 'kelebihan'
                          ? 'bg-purple-50/70 border-purple-300'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-xs text-slate-800">
                        <span>Kelas {st.cls?.name || 'Unknown'} — {st.sbj?.code}</span>
                        {st.status === 'kurang' && (
                          <span className="bg-amber-200 text-amber-950 text-[10px] px-2 py-0.5 rounded font-extrabold">
                            ⚠️ Kurang {Math.abs(st.diff)} JP
                          </span>
                        )}
                        {st.status === 'kelebihan' && (
                          <span className="bg-purple-200 text-purple-950 text-[10px] px-2 py-0.5 rounded font-extrabold">
                            🚨 Kelebihan {st.diff} JP
                          </span>
                        )}
                        {st.status === 'pas' && (
                          <span className="bg-emerald-200 text-emerald-950 text-[10px] px-2 py-0.5 rounded font-extrabold">
                            ✅ Pas
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 flex justify-between">
                        <span>{st.sbj?.name}</span>
                        <span className="font-bold text-slate-800">
                          {st.actualHours} / {st.targetHours} JP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 3. VIEW MATRIKS SEMUA KELAS */}
      {viewMode === 'master' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-800">
              Matriks Master Jadwal Seluruh Kelas (SMP Kelas 7, 8 & 9)
            </h2>
            <p className="text-xs text-slate-500">Tampilan berdampingan untuk analisa beban ruang dan guru sekolah.</p>
          </div>

          {activeDays.map((day) => (
            <div key={day.index} className="mb-8 border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-slate-900 text-white font-bold p-3 px-4 text-sm flex items-center justify-between">
                <span>HARI {day.name.toUpperCase()}</span>
                <span className="text-xs text-slate-400 font-normal">
                  {classes.length} Rombongan Belajar
                </span>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 text-xs font-bold border-b border-slate-200">
                    <th className="p-2.5 w-24 border-r border-slate-200">Jam ke-</th>
                    {classes.map((cls) => (
                      <th key={cls.id} className="p-2.5 text-center border-r border-slate-200">
                        Kelas {cls.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {Array.from({ length: maxSlot }).map((_, slotIdx) => {
                    const slotCfg = slots.find(
                      (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
                    );

                    return (
                      <tr key={slotIdx} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-800 border-r border-slate-200 bg-slate-50">
                          Jam {slotIdx + 1}
                        </td>

                        {classes.map((cls) => {
                          if (slotCfg && slotCfg.slotType !== 'kbm') {
                            const meta = SLOT_TYPE_LABELS[slotCfg.slotType];
                            return (
                              <td
                                key={cls.id}
                                className="p-2 border-r border-slate-200 text-center bg-slate-50/50"
                              >
                                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${meta.badgeClass}`}>
                                  {meta.label}
                                </span>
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
                          const hasClash = isCellClashing(cls.id, day.index, slotIdx);

                          return (
                            <td key={cls.id} className="p-2 border-r border-slate-200">
                              {cell && subject && teacher ? (
                                <div
                                  className={`p-1.5 rounded-lg border text-center ${
                                    hasClash
                                      ? 'bg-red-100 border-red-400 text-red-900 font-bold'
                                      : `${subject.color}`
                                  }`}
                                >
                                  <div className="font-bold text-[11px]">{subject.code}</div>
                                  <div className="text-[10px] opacity-80">{teacher.code}</div>
                                </div>
                              ) : (
                                <div className="text-center text-slate-300 font-mono">-</div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Edit Slot Modal */}
      {editingSlot && (
        <SlotEditModal
          isOpen={!!editingSlot}
          onClose={() => setEditingSlot(null)}
          targetClass={editingSlot.targetClass}
          dayIndex={editingSlot.dayIndex}
          slotIndex={editingSlot.slotIndex}
          currentCell={schedule.find(
            (c) =>
              c.classId === editingSlot.targetClass.id &&
              c.dayIndex === editingSlot.dayIndex &&
              c.slotIndex === editingSlot.slotIndex
          )}
          schedule={schedule}
          teachers={teachers}
          subjects={subjects}
          classes={classes}
          assignments={assignments}
          onSaveCell={handleSaveCell}
          onClearCell={() =>
            handleClearCell(
              editingSlot.targetClass.id,
              editingSlot.dayIndex,
              editingSlot.slotIndex
            )
          }
        />
      )}

    </div>
  );
};
