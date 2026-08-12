import React, { useState, useEffect } from 'react';
import {
  ScheduleCell,
  SchoolClass,
  Subject,
  Teacher,
  TeacherAssignment,
  SlotConfig,
  SCHOOL_DAYS,
} from '../../types';
import { AlertTriangle, CheckCircle, X, Trash2, Save, UserCheck, BookOpen } from 'lucide-react';

interface SlotEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetClass: SchoolClass;
  dayIndex: number;
  slotIndex: number;
  currentCell?: ScheduleCell;
  schedule: ScheduleCell[];
  teachers: Teacher[];
  subjects: Subject[];
  classes: SchoolClass[];
  assignments: TeacherAssignment[];
  onSaveCell: (updatedCell: ScheduleCell) => void;
  onClearCell: () => void;
}

export const SlotEditModal: React.FC<SlotEditModalProps> = ({
  isOpen,
  onClose,
  targetClass,
  dayIndex,
  slotIndex,
  currentCell,
  schedule,
  teachers,
  subjects,
  classes,
  assignments,
  onSaveCell,
  onClearCell,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    currentCell?.subjectId || ''
  );
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    currentCell?.teacherId || ''
  );

  useEffect(() => {
    setSelectedSubjectId(currentCell?.subjectId || '');
    setSelectedTeacherId(currentCell?.teacherId || '');
  }, [currentCell]);

  if (!isOpen) return null;

  const dayInfo = SCHOOL_DAYS.find((d) => d.index === dayIndex);

  // When subject changes, auto-suggest assigned teacher for this class & subject if available
  const handleSubjectChange = (subjectId: string) => {
    setSelectedSubjectId(subjectId);

    // Find assignment for this class + subject
    const matchingAsg = assignments.find(
      (a) => a.classId === targetClass.id && a.subjectId === subjectId
    );
    if (matchingAsg) {
      setSelectedTeacherId(matchingAsg.teacherId);
    }
  };

  // Real-time Clash Check for selected teacher
  const findTeacherOccupiedClass = (tId: string) => {
    if (!tId) return null;
    const clashingCell = schedule.find(
      (c) =>
        c.teacherId === tId &&
        c.dayIndex === dayIndex &&
        c.slotIndex === slotIndex &&
        c.classId !== targetClass.id &&
        c.subjectId
    );
    if (clashingCell) {
      const cls = classes.find((cl) => cl.id === clashingCell.classId);
      const sbj = subjects.find((s) => s.id === clashingCell.subjectId);
      return {
        className: cls?.name || clashingCell.classId,
        subjectName: sbj?.name || '',
      };
    }
    return null;
  };

  const selectedTeacherClash = findTeacherOccupiedClass(selectedTeacherId);

  const handleSave = () => {
    onSaveCell({
      classId: targetClass.id,
      dayIndex,
      slotIndex,
      subjectId: selectedSubjectId || undefined,
      teacherId: selectedTeacherId || undefined,
      isManualOverride: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              Edit Slot Manual (KBM)
            </div>
            <h3 className="text-base font-bold text-white">
              Kelas {targetClass.name} — {dayInfo?.name}, Jam ke-{slotIndex + 1}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          
          {/* 1. Subject Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>Pilih Mata Pelajaran</span>
              </span>
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full text-sm font-semibold rounded-xl border border-slate-300 p-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Kosongkan Slot (Tidak Ada Pelajaran) --</option>
              {subjects.map((s) => {
                const asg = assignments.find(
                  (a) => a.classId === targetClass.id && a.subjectId === s.id
                );
                const targetHours = asg ? asg.targetHours : (s.hoursPerWeek || 0);
                const actualHours = schedule.filter(
                  (c) => c.classId === targetClass.id && c.subjectId === s.id
                ).length;
                const diff = actualHours - targetHours;

                let statusBadge = '';
                if (diff < 0) {
                  statusBadge = `⚠️ [KURANG ${Math.abs(diff)} JP]`;
                } else if (diff > 0) {
                  statusBadge = `🚨 [KELEBIHAN ${diff} JP]`;
                } else if (targetHours > 0) {
                  statusBadge = `✅ [PAS ${targetHours} JP]`;
                }

                return (
                  <option key={s.id} value={s.id}>
                    {statusBadge} [{s.code}] {s.name} ({actualHours}/{targetHours} JP)
                  </option>
                );
              })}
            </select>

            {/* Live Subject Hours Status Banner */}
            {selectedSubjectId && (() => {
              const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
              const asg = assignments.find(
                (a) => a.classId === targetClass.id && a.subjectId === selectedSubjectId
              );
              const targetHours = asg ? asg.targetHours : (selectedSubject?.hoursPerWeek || 0);
              const actualHours = schedule.filter(
                (c) => c.classId === targetClass.id && c.subjectId === selectedSubjectId
              ).length;
              const diff = actualHours - targetHours;

              return (
                <div
                  className={`mt-2 p-2.5 rounded-xl border text-xs flex items-center justify-between font-medium ${
                    diff < 0
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : diff > 0
                      ? 'bg-purple-50 border-purple-300 text-purple-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  }`}
                >
                  <span>
                    Status Pelajaran di Kelas {targetClass.name}:{' '}
                    <strong>{actualHours} JP Terjadwal</strong> dari Target <strong>{targetHours} JP</strong>
                  </span>
                  {diff < 0 && (
                    <span className="font-extrabold bg-amber-200 px-2 py-0.5 rounded text-[10px]">
                      ⚠️ Kurang {Math.abs(diff)} JP
                    </span>
                  )}
                  {diff > 0 && (
                    <span className="font-extrabold bg-purple-200 px-2 py-0.5 rounded text-[10px]">
                      🚨 Kelebihan {diff} JP
                    </span>
                  )}
                  {diff === 0 && (
                    <span className="font-extrabold bg-emerald-200 px-2 py-0.5 rounded text-[10px]">
                      ✅ Sesuai Target
                    </span>
                  )}
                </div>
              );
            })()}
          </div>

          {/* 2. Teacher Selector with Anti-Bentrok Badges */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>Pilih Guru Pengampu</span>
            </label>
            
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className={`w-full text-sm font-semibold rounded-xl border p-3 transition-all ${
                selectedTeacherClash
                  ? 'border-red-400 bg-red-50 text-red-900 ring-2 ring-red-300'
                  : 'border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500'
              }`}
            >
              <option value="">-- Pilih Guru --</option>
              {teachers.map((t) => {
                const occupied = findTeacherOccupiedClass(t.id);
                return (
                  <option key={t.id} value={t.id}>
                    {occupied
                      ? `⚠️ [BENTROK: Kelas ${occupied.className}] ${t.name} (${t.code})`
                      : `✅ [TERSEDIA] ${t.name} (${t.code})`}
                  </option>
                );
              })}
            </select>

            {/* Clash Alert Banner */}
            {selectedTeacherClash && (
              <div className="mt-2 p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs flex items-start space-x-2 animate-pulse">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">PERINGATAN BENTROK:</span> Guru ini sedang mengajar{' '}
                  <span className="font-bold underline">{selectedTeacherClash.subjectName}</span> di Kelas{' '}
                  <span className="font-bold underline">Kelas {selectedTeacherClash.className}</span> pada jam yang sama!
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClearCell();
              onClose();
            }}
            className="flex items-center space-x-1.5 text-slate-500 hover:text-red-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Kosongkan Slot</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
