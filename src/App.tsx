import React, { useState, useEffect } from 'react';
import {
  SchoolClass,
  Subject,
  Teacher,
  TeacherAssignment,
  SlotConfig,
  ScheduleCell,
  ClashWarning,
  ScheduleTemplate,
} from './types';
import {
  DEFAULT_CLASSES,
  DEFAULT_SUBJECTS,
  DEFAULT_TEACHERS,
  getDefaultTeacherAssignments,
  getDefaultSlotConfigs,
  getDefaultScheduleTemplates,
} from './data/defaultPreset';
import {
  generateAutomaticSchedule,
  calculateSchedulerStats,
  compactScheduleToStart,
} from './utils/scheduler';
import { exportScheduleToExcel, exportBackupJSON } from './utils/exportUtils';

import { Header } from './components/Header';
import { MasterManagement } from './components/DataMaster/MasterManagement';
import { SlotGridConfigurator } from './components/SlotConfigurator/SlotGridConfigurator';
import { ScheduleView } from './components/Schedule/ScheduleView';
import { ConflictPanel } from './components/Schedule/ConflictPanel';
import { PrintView } from './components/PrintView';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'schedule' | 'master' | 'slots'>('schedule');

  // Master Data
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('smp_teachers');
    return saved ? JSON.parse(saved) : DEFAULT_TEACHERS;
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('smp_subjects');
    return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
  });

  const [classes, setClasses] = useState<SchoolClass[]>(() => {
    const saved = localStorage.getItem('smp_classes');
    return saved ? JSON.parse(saved) : DEFAULT_CLASSES;
  });

  const [assignments, setAssignments] = useState<TeacherAssignment[]>(() => {
    const saved = localStorage.getItem('smp_assignments');
    return saved ? JSON.parse(saved) : getDefaultTeacherAssignments();
  });

  // Schedule Templates State
  const [templates, setTemplates] = useState<ScheduleTemplate[]>(() => {
    const saved = localStorage.getItem('smp_schedule_templates');
    return saved ? JSON.parse(saved) : getDefaultScheduleTemplates();
  });

  const [activeTemplateId, setActiveTemplateId] = useState<string>(() => {
    const saved = localStorage.getItem('smp_active_template_id');
    return saved || 'tpl-reguler-40m';
  });

  const [slots, setSlots] = useState<SlotConfig[]>(() => {
    const saved = localStorage.getItem('smp_slots');
    return saved ? JSON.parse(saved) : getDefaultSlotConfigs();
  });

  const [numDays, setNumDays] = useState<number>(5);

  const [schedule, setSchedule] = useState<ScheduleCell[]>(() => {
    const saved = localStorage.getItem('smp_schedule');
    if (saved) return JSON.parse(saved);
    // Initial auto generate
    const { schedule: initialSched } = generateAutomaticSchedule(
      getDefaultTeacherAssignments(),
      DEFAULT_CLASSES,
      getDefaultSlotConfigs(),
      false,
      [],
      DEFAULT_TEACHERS
    );
    return initialSched;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [appModal, setAppModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'warning' | 'info';
  } | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showAppToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Save to LocalStorage on changes
  useEffect(() => {
    localStorage.setItem('smp_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('smp_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('smp_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('smp_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem('smp_schedule_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('smp_active_template_id', activeTemplateId);
  }, [activeTemplateId]);

  useEffect(() => {
    localStorage.setItem('smp_slots', JSON.stringify(slots));
  }, [slots]);

  useEffect(() => {
    localStorage.setItem('smp_schedule', JSON.stringify(schedule));
  }, [schedule]);

  // Compute stats & clashes
  const schedulerStats = calculateSchedulerStats(
    schedule,
    assignments,
    teachers,
    classes,
    slots,
    subjects
  );

  // Auto Generate Handler
  const handleGenerateAuto = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const { schedule: newSched, stats } = generateAutomaticSchedule(
        assignments,
        classes,
        slots,
        true, // preserve manual overrides
        schedule,
        teachers
      );

      setSchedule(newSched);
      setIsGenerating(false);

      if (stats.clashes.length === 0) {
        setAppModal({
          isOpen: true,
          title: '✨ Jadwal Berhasil Dibuat!',
          message: `SUKSES! Jadwal otomatis berhasil dibuat 100% Bebas Bentrok. Total Jam Terjadwal: ${stats.assignedHours} JP.`,
          type: 'success',
        });
      } else {
        setAppModal({
          isOpen: true,
          title: '⚠️ Jadwal Selesai dengan Catatan',
          message: `Jadwal otomatis dibuat dengan ${stats.clashes.length} bentrok. Anda dapat meninjau & mengedit slot secara manual.`,
          type: 'warning',
        });
      }
    }, 400);
  };

  // Compact schedule (Move empty slots to end of day)
  const handleCompactSchedule = () => {
    const compacted = compactScheduleToStart(schedule, classes, slots);
    setSchedule(compacted);
    setAppModal({
      isOpen: true,
      title: '✨ Jam Kosong Berhasil Dirapatkan!',
      message: 'Semua jam pelajaran untuk seluruh kelas telah dirapatkan ke awal hari. Jika ada jam kosong, telah disimpan di akhir hari.',
      type: 'success',
    });
  };

  // Reset & Load Preset SMP Data Handler
  const confirmLoadPreset = () => {
    const defaultAsg = getDefaultTeacherAssignments();
    const defaultSlt = getDefaultSlotConfigs();

    setTeachers(DEFAULT_TEACHERS);
    setSubjects(DEFAULT_SUBJECTS);
    setClasses(DEFAULT_CLASSES);
    setAssignments(defaultAsg);
    setSlots(defaultSlt);

    const { schedule: newSched } = generateAutomaticSchedule(
      defaultAsg,
      DEFAULT_CLASSES,
      defaultSlt,
      false,
      [],
      DEFAULT_TEACHERS
    );
    setSchedule(newSched);
    setShowResetConfirm(false);
    showAppToast('Data preset SMP berhasil dimuat kembali!');
  };

  // Export handlers
  const handleExportExcel = () => {
    exportScheduleToExcel(schedule, classes, subjects, teachers, slots);
  };

  const handleExportJSON = () => {
    exportBackupJSON({ teachers, subjects, classes, assignments, slots, schedule });
  };

  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            if (data.teachers && data.subjects && data.classes) {
              setTeachers(data.teachers);
              setSubjects(data.subjects);
              setClasses(data.classes);
              if (data.assignments) setAssignments(data.assignments);
              if (data.slots) setSlots(data.slots);
              if (data.schedule) setSchedule(data.schedule);
              showAppToast('Data backup berhasil diimpor!');
            }
          } catch (err) {
            setAppModal({
              isOpen: true,
              title: 'Gagal Impor',
              message: 'Gagal mengimpor file backup. Format JSON tidak valid.',
              type: 'warning',
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans print:bg-white">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onGenerateAuto={handleGenerateAuto}
        onLoadPreset={() => setShowResetConfirm(true)}
        onExportExcel={handleExportExcel}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onPrint={handlePrint}
        isGenerating={isGenerating}
        clashCount={schedulerStats.clashes.length}
      />

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 print:hidden space-y-6">
        
        {/* Validation Banner on Schedule tab */}
        {activeTab === 'schedule' && (
          <ConflictPanel
            clashes={schedulerStats.clashes}
            discrepancies={schedulerStats.discrepancies}
            gaps={schedulerStats.gaps}
            totalRequired={schedulerStats.totalRequiredHours}
            totalAssigned={schedulerStats.assignedHours}
            onGenerateAuto={handleGenerateAuto}
            onCompactSchedule={handleCompactSchedule}
          />
        )}

        {/* Tab 1: Interactive Schedule */}
        {activeTab === 'schedule' && (
          <ScheduleView
            schedule={schedule}
            setSchedule={setSchedule}
            classes={classes}
            setClasses={setClasses}
            subjects={subjects}
            teachers={teachers}
            assignments={assignments}
            slots={slots}
            templates={templates}
            activeTemplateId={activeTemplateId}
            setActiveTemplateId={setActiveTemplateId}
            clashes={schedulerStats.clashes}
            numDays={numDays}
          />
        )}

        {/* Tab 2: Slot Configurator */}
        {activeTab === 'slots' && (
          <SlotGridConfigurator
            slots={slots}
            setSlots={setSlots}
            templates={templates}
            setTemplates={setTemplates}
            activeTemplateId={activeTemplateId}
            setActiveTemplateId={setActiveTemplateId}
            classes={classes}
            setClasses={setClasses}
            numDays={numDays}
            setNumDays={setNumDays}
          />
        )}

        {/* Tab 3: Master Data Management */}
        {activeTab === 'master' && (
          <MasterManagement
            teachers={teachers}
            setTeachers={setTeachers}
            subjects={subjects}
            setSubjects={setSubjects}
            classes={classes}
            setClasses={setClasses}
            assignments={assignments}
            setAssignments={setAssignments}
          />
        )}

      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center space-x-3 text-amber-600">
              <div className="p-3 bg-amber-100 rounded-xl">
                <span className="text-xl">⚠️</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Reset & Preset SMP</h3>
                <p className="text-xs text-slate-500">Konfirmasi pemuatan data awal</p>
              </div>
            </div>

            <p className="text-sm text-slate-700">
              Muat ulang data preset SMP (Kelas 7, 8, 9)? Semua perubahan data dan jadwal saat ini akan digantikan dengan data standar.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmLoadPreset}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Muat Preset SMP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* App Notification Modal */}
      {appModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900">{appModal.title}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{appModal.message}</p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setAppModal(null)}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Message */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center space-x-3 animate-in slide-in-from-bottom-5">
          <span className="text-xs font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Printable Sheet Element (Triggered during print mode) */}
      <PrintView
        schedule={schedule}
        classes={classes}
        subjects={subjects}
        teachers={teachers}
        slots={slots}
      />
    </div>
  );
}
