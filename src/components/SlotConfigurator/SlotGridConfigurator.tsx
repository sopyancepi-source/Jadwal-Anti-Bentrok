import React, { useState, useEffect } from 'react';
import { SlotConfig, SlotType, SCHOOL_DAYS, SLOT_TYPE_LABELS, ScheduleTemplate, SchoolClass } from '../../types';
import {
  Sliders,
  Clock,
  Check,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Timer,
  Zap,
  CheckCircle2,
  FolderPlus,
  Save,
  Plus,
  Trash2,
  Copy,
  CheckCircle,
  Layers,
  BookOpen,
} from 'lucide-react';

interface SlotGridConfiguratorProps {
  slots: SlotConfig[];
  setSlots: React.Dispatch<React.SetStateAction<SlotConfig[]>>;
  templates: ScheduleTemplate[];
  setTemplates: React.Dispatch<React.SetStateAction<ScheduleTemplate[]>>;
  activeTemplateId: string;
  setActiveTemplateId: (id: string) => void;
  classes: SchoolClass[];
  setClasses: React.Dispatch<React.SetStateAction<SchoolClass[]>>;
  numDays: number;
  setNumDays: (n: number) => void;
}

export const SlotGridConfigurator: React.FC<SlotGridConfiguratorProps> = ({
  slots,
  setSlots,
  templates,
  setTemplates,
  activeTemplateId,
  setActiveTemplateId,
  classes,
  setClasses,
  numDays,
  setNumDays,
}) => {
  // Current active template being edited
  const [editingTemplateId, setEditingTemplateId] = useState<string>(
    activeTemplateId || templates[0]?.id || 'tpl-reguler-40m'
  );

  const currentEditingTemplate = templates.find((t) => t.id === editingTemplateId) || templates[0];

  // Template Form Metadata
  const [templateName, setTemplateName] = useState<string>(
    currentEditingTemplate?.name || 'Template Standard Reguler (10 Slot - 40m)'
  );
  const [templateDesc, setTemplateDesc] = useState<string>(
    currentEditingTemplate?.description || ''
  );

  // Max slotIndex currently in slots
  const currentMaxSlots = Math.max(...slots.map((s) => s.slotIndex), -1) + 1 || 8;
  const [slotCountInput, setSlotCountInput] = useState<string>(currentMaxSlots.toString());

  // Slot duration and timing settings
  const [jpMinutes, setJpMinutes] = useState<number>(currentEditingTemplate?.jpMinutes || 40);
  const [dayStartTime, setDayStartTime] = useState<string>(
    currentEditingTemplate?.dayStartTime || '07.00'
  );
  const [break1Minutes, setBreak1Minutes] = useState<number>(
    currentEditingTemplate?.break1Minutes || 20
  );
  const [break2Minutes, setBreak2Minutes] = useState<number>(
    currentEditingTemplate?.break2Minutes || 30
  );

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal dialog states (replacing browser native confirm/alert)
  const [templateToDelete, setTemplateToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isSaveAsNewOpen, setIsSaveAsNewOpen] = useState<boolean>(false);
  const [newTemplateNameInput, setNewTemplateNameInput] = useState<string>('');

  // Slot editor state
  const [editingSlotKey, setEditingSlotKey] = useState<string | null>(null);

  // Active days
  const activeDays = SCHOOL_DAYS.slice(0, numDays);

  // When editing template changes, load its parameters & slots
  useEffect(() => {
    if (currentEditingTemplate) {
      setTemplateName(currentEditingTemplate.name);
      setTemplateDesc(currentEditingTemplate.description || '');
      setJpMinutes(currentEditingTemplate.jpMinutes || 40);
      setDayStartTime(currentEditingTemplate.dayStartTime || '07.00');
      setBreak1Minutes(currentEditingTemplate.break1Minutes || 20);
      setBreak2Minutes(currentEditingTemplate.break2Minutes || 30);
      setNumDays(currentEditingTemplate.numDays || 5);
      if (currentEditingTemplate.slots && currentEditingTemplate.slots.length > 0) {
        setSlots(currentEditingTemplate.slots);
        const maxIdx = Math.max(...currentEditingTemplate.slots.map((s) => s.slotIndex), -1) + 1;
        setSlotCountInput((maxIdx || 8).toString());
      }
    }
  }, [editingTemplateId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Helper functions for time arithmetic
  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 7 * 60;
    const cleanStr = timeStr.trim().replace(':', '.');
    const parts = cleanStr.split('.');
    const hours = parseInt(parts[0], 10) || 7;
    const mins = parseInt(parts[1], 10) || 0;
    return hours * 60 + mins;
  };

  const formatMinutesToTime = (totalMins: number): string => {
    const normalized = (totalMins + 24 * 60) % (24 * 60);
    const h = Math.floor(normalized / 60).toString().padStart(2, '0');
    const m = (normalized % 60).toString().padStart(2, '0');
    return `${h}.${m}`;
  };

  // Recalculate template schedule start/end times sequentially
  const handleRecalculateTemplateTimes = (
    overrideJpMin?: number,
    overrideStartTime?: string,
    overrideB1?: number,
    overrideB2?: number,
    silent: boolean = false
  ) => {
    const jpMin = overrideJpMin ?? jpMinutes;
    const startStr = overrideStartTime ?? dayStartTime;
    const b1Min = overrideB1 ?? break1Minutes;
    const b2Min = overrideB2 ?? break2Minutes;

    let currentMin = parseTimeToMinutes(startStr);
    const maxSlots = Math.max(...slots.map((s) => s.slotIndex), -1) + 1 || 8;

    const newSlots = slots.map((s) => ({ ...s }));

    for (let slotIdx = 0; slotIdx < maxSlots; slotIdx++) {
      const sampleSlot = newSlots.find((s) => s.slotIndex === slotIdx);
      const isBreak = sampleSlot?.slotType === 'istirahat';

      let duration = jpMin;
      if (isBreak) {
        if (slotIdx === 3 || sampleSlot?.label?.includes('1')) {
          duration = b1Min;
        } else {
          duration = b2Min;
        }
      }

      const slotStartStr = formatMinutesToTime(currentMin);
      const slotEndStr = formatMinutesToTime(currentMin + duration);

      // Apply to all days at this slotIndex
      for (let i = 0; i < newSlots.length; i++) {
        if (newSlots[i].slotIndex === slotIdx) {
          newSlots[i] = {
            ...newSlots[i],
            startTime: slotStartStr,
            endTime: slotEndStr,
          };
        }
      }

      currentMin += duration;
    }

    setSlots(newSlots);
    if (!silent) {
      showToast(`Template waktu diperbarui! (1 JP = ${jpMin} menit, mulai ${startStr})`);
    }
  };

  // Handle setting total slots per day
  const handleApplySlotCount = () => {
    const targetCount = parseInt(slotCountInput, 10);
    if (isNaN(targetCount) || targetCount < 4 || targetCount > 12) {
      alert('Jumlah slot per hari harus antara 4 sampai 12.');
      return;
    }

    const newSlots: SlotConfig[] = [];

    // Precalculate time slots
    let currentMin = parseTimeToMinutes(dayStartTime);
    const calculatedTimes: { start: string; end: string }[] = [];

    for (let sIdx = 0; sIdx < targetCount; sIdx++) {
      let duration = jpMinutes;
      if (sIdx === 3) duration = break1Minutes;
      if (sIdx === 7) duration = break2Minutes;

      const start = formatMinutesToTime(currentMin);
      const end = formatMinutesToTime(currentMin + duration);
      calculatedTimes.push({ start, end });
      currentMin += duration;
    }

    activeDays.forEach((day) => {
      for (let sIdx = 0; sIdx < targetCount; sIdx++) {
        const existing = slots.find((s) => s.dayIndex === day.index && s.slotIndex === sIdx);
        const time = calculatedTimes[sIdx];

        if (existing) {
          newSlots.push({
            ...existing,
            startTime: time.start,
            endTime: time.end,
          });
        } else {
          let defaultType: SlotType = 'kbm';
          let label: string | undefined = undefined;

          if (sIdx === 0 && day.index === 0) {
            defaultType = 'upacara';
            label = 'Upacara Bendera';
          } else if (sIdx === 0) {
            defaultType = 'pembiasaan';
            label = 'Pembiasaan Pagi';
          } else if (sIdx === 3) {
            defaultType = 'istirahat';
            label = 'Istirahat 1';
          } else if (sIdx === 7) {
            defaultType = 'istirahat';
            label = 'Istirahat 2 / Ishoma';
          }

          newSlots.push({
            dayIndex: day.index,
            slotIndex: sIdx,
            startTime: time.start,
            endTime: time.end,
            slotType: defaultType,
            label,
          });
        }
      }
    });

    setSlots(newSlots);
    showToast(`Template slot berhasil diterapkan (${targetCount} slot per hari).`);
  };

  // Change slot activity type
  const handleUpdateSlotType = (dayIndex: number, slotIndex: number, newType: SlotType) => {
    setSlots((prev) =>
      prev.map((s) => {
        if (s.dayIndex === dayIndex && s.slotIndex === slotIndex) {
          return {
            ...s,
            slotType: newType,
            label: newType === 'kbm' ? undefined : SLOT_TYPE_LABELS[newType].label,
          };
        }
        return s;
      })
    );
    setEditingSlotKey(null);
  };

  // Bulk update slot time for a slotIndex across all days
  const handleUpdateSlotTime = (slotIdx: number, startTime: string, endTime: string) => {
    setSlots((prev) =>
      prev.map((s) => {
        if (s.slotIndex === slotIdx) {
          return { ...s, startTime, endTime };
        }
        return s;
      })
    );
  };

  // --- TEMPLATE MANAGEMENT HANDLERS ---

  // 1. Save changes to current template
  const handleSaveCurrentTemplate = () => {
    if (!templateName.trim()) {
      alert('Mohon isi nama template!');
      return;
    }

    const updatedTpl: ScheduleTemplate = {
      id: editingTemplateId,
      name: templateName.trim(),
      description: templateDesc.trim(),
      jpMinutes,
      dayStartTime,
      break1Minutes,
      break2Minutes,
      slotsPerDay: parseInt(slotCountInput, 10) || 8,
      numDays,
      slots,
      updatedAt: new Date().toISOString(),
    };

    setTemplates((prev) =>
      prev.map((t) => (t.id === editingTemplateId ? updatedTpl : t))
    );
    showToast(`Template "${updatedTpl.name}" berhasil disimpan!`);
  };

  // 2. Open Save as new template modal
  const handleOpenSaveAsNew = () => {
    setNewTemplateNameInput(`${templateName} (Baru)`);
    setIsSaveAsNewOpen(true);
  };

  const confirmSaveAsNewTemplate = () => {
    if (!newTemplateNameInput.trim()) {
      showToast('Mohon isi nama template baru!');
      return;
    }

    const newId = `tpl-${Date.now()}`;
    const newTpl: ScheduleTemplate = {
      id: newId,
      name: newTemplateNameInput.trim(),
      description: templateDesc.trim() || 'Template buatan pengguna',
      jpMinutes,
      dayStartTime,
      break1Minutes,
      break2Minutes,
      slotsPerDay: parseInt(slotCountInput, 10) || 8,
      numDays,
      slots,
      updatedAt: new Date().toISOString(),
    };

    setTemplates((prev) => [...prev, newTpl]);
    setEditingTemplateId(newId);
    setTemplateName(newTpl.name);
    setIsSaveAsNewOpen(false);
    showToast(`Template baru "${newTpl.name}" berhasil dibuat!`);
  };

  // 3. Create fresh blank template
  const handleCreateBlankTemplate = () => {
    const newId = `tpl-${Date.now()}`;
    const newTpl: ScheduleTemplate = {
      id: newId,
      name: `Template KBM Baru ${templates.length + 1}`,
      description: 'Template jadwal waktu siap pakai',
      jpMinutes: 40,
      dayStartTime: '07.00',
      break1Minutes: 20,
      break2Minutes: 30,
      slotsPerDay: 8,
      numDays: 5,
      slots,
      updatedAt: new Date().toISOString(),
    };

    setTemplates((prev) => [...prev, newTpl]);
    setEditingTemplateId(newId);
    showToast(`Template baru dibuat. Silahkan atur slot waktu & simpan.`);
  };

  // 4. Duplicate template
  const handleDuplicateTemplate = (tpl: ScheduleTemplate, e: React.MouseEvent) => {
    e.stopPropagation();
    const dupId = `tpl-${Date.now()}`;
    const dupTpl: ScheduleTemplate = {
      ...tpl,
      id: dupId,
      name: `${tpl.name} (Salinan)`,
      updatedAt: new Date().toISOString(),
    };
    setTemplates((prev) => [...prev, dupTpl]);
    setEditingTemplateId(dupId);
    showToast(`Template "${tpl.name}" berhasil diduplikat!`);
  };

  // 5. Trigger delete modal
  const handleDeleteTemplate = (tplId: string, tplName: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (templates.length <= 1) {
      showToast('Minimal harus ada 1 template jadwal waktu di sekolah.');
      return;
    }
    setTemplateToDelete({ id: tplId, name: tplName });
  };

  const confirmDeleteTemplate = () => {
    if (!templateToDelete) return;
    const { id: tplId, name: tplName } = templateToDelete;
    const remaining = templates.filter((t) => t.id !== tplId);
    setTemplates(remaining);
    if (editingTemplateId === tplId) {
      setEditingTemplateId(remaining[0].id);
    }
    if (activeTemplateId === tplId) {
      setActiveTemplateId(remaining[0].id);
    }
    showToast(`Template "${tplName}" berhasil dihapus.`);
    setTemplateToDelete(null);
  };

  // 6. Apply template to ALL classes
  const handleApplyToAllClasses = (tpl: ScheduleTemplate, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTemplateId(tpl.id);
    setClasses((prev) =>
      prev.map((c) => ({
        ...c,
        templateId: tpl.id,
      }))
    );
    showToast(`Template "${tpl.name}" berhasil diterapkan ke SEMUA KELAS!`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-800 text-white px-4 py-3 rounded-xl shadow-xl flex items-center space-x-2 text-xs font-bold border border-emerald-600 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {templateToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-full shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800">Konfirmasi Hapus Template</h3>
                <p className="text-xs text-slate-500">Tindakan ini akan menghapus template dari daftar.</p>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
              Apakah Anda yakin ingin menghapus template <strong className="text-slate-900 font-bold">"{templateToDelete.name}"</strong>?
            </p>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setTemplateToDelete(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteTemplate}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all cursor-pointer shadow-xs"
              >
                Ya, Hapus Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save As New Modal */}
      {isSaveAsNewOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-3 text-indigo-600">
              <div className="p-3 bg-indigo-100 rounded-full shrink-0">
                <FolderPlus className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800">Simpan Sebagai Template Baru</h3>
                <p className="text-xs text-slate-500">Buat salinan template dengan nama berbeda.</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Template Baru</label>
              <input
                type="text"
                value={newTemplateNameInput}
                onChange={(e) => setNewTemplateNameInput(e.target.value)}
                placeholder="Masukkan nama template..."
                className="w-full text-xs font-bold rounded-xl border border-slate-300 p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
            </div>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSaveAsNewOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmSaveAsNewTemplate}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all cursor-pointer shadow-xs"
              >
                Simpan Template Baru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SECTION 1: DAFTAR TEMPLATE SIAP PAKAI ================= */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-900 p-6 rounded-2xl shadow-lg text-white space-y-5 border border-indigo-700/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-800/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30 mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Pusat Template Slot Waktu</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>Daftar Template Jadwal Waktu Siap Pakai</span>
            </h2>
            <p className="text-xs text-indigo-200/80 mt-1 max-w-2xl">
              Buat dan simpan berbagai variasi template slot waktu (misal: Reguler 40m, Merdeka 45m, atau Ramadhan 35m). Setiap kelas dapat memilih template siap pakai yang ada di daftar ini.
            </p>
          </div>

          <button
            onClick={handleCreateBlankTemplate}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Template Baru</span>
          </button>
        </div>

        {/* Templates Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((tpl) => {
            const isEditing = editingTemplateId === tpl.id;
            const isGlobalActive = activeTemplateId === tpl.id;
            const classesUsingCount = classes.filter((c) => (c.templateId || activeTemplateId) === tpl.id).length;

            return (
              <div
                key={tpl.id}
                onClick={() => setEditingTemplateId(tpl.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                  isEditing
                    ? 'bg-indigo-950/80 border-indigo-400 ring-2 ring-indigo-400/50 shadow-xl'
                    : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800 hover:border-indigo-500/50'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Badges & Title */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-white line-clamp-1">{tpl.name}</h3>
                    {isGlobalActive && (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <Check className="w-3 h-3" /> Default Sekolah
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 min-h-[32px]">
                    {tpl.description || 'Template slot jam pelajaran sekolah.'}
                  </p>

                  {/* Badges Info */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-200 border border-indigo-500/30">
                      ⏱️ 1 JP = {tpl.jpMinutes} Menit
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 border border-purple-500/30">
                      🌅 Mulai {tpl.dayStartTime}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">
                      📊 {tpl.slotsPerDay || 8} Slot / Hari
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30">
                      🏫 Dipakai {classesUsingCount} Kelas
                    </span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleDuplicateTemplate(tpl, e)}
                      title="Duplikat Template ini"
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-all cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-indigo-300" />
                      <span>Duplikat</span>
                    </button>
                    {templates.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteTemplate(tpl.id, tpl.name, e)}
                        title="Hapus Template ini"
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleApplyToAllClasses(tpl, e)}
                      className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-lg transition-all border border-emerald-500/30 cursor-pointer"
                    >
                      Terapkan ke Semua Kelas
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTemplateId(tpl.id)}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        isEditing
                          ? 'bg-indigo-500 text-white shadow-xs'
                          : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                      }`}
                    >
                      {isEditing ? 'Sedang Diedit' : 'Edit Slot'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= SECTION 2: EDIT PARAMETER & FORM TEMPLATE ================= */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
              <Sliders className="w-3.5 h-3.5" />
              <span>Form Edit Template: {templateName}</span>
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Atur Parameter & Slot Waktu Template Ini
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCurrentTemplate}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
            <button
              type="button"
              onClick={handleOpenSaveAsNew}
              className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-emerald-300 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan Sebagai Template Baru</span>
            </button>
            <button
              type="button"
              onClick={(e) => currentEditingTemplate && handleDuplicateTemplate(currentEditingTemplate, e)}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-2.5 rounded-xl border border-slate-300 transition-all cursor-pointer"
              title="Duplikat Template Ini"
            >
              <Copy className="w-4 h-4 text-indigo-600" />
              <span>Duplikat</span>
            </button>
            {templates.length > 1 && currentEditingTemplate && (
              <button
                type="button"
                onClick={(e) => handleDeleteTemplate(currentEditingTemplate.id, currentEditingTemplate.name, e)}
                className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-2.5 rounded-xl border border-rose-200 transition-all cursor-pointer"
                title="Hapus Template Ini"
              >
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>

        {/* Template Information Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Template Waktu</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Contoh: Template Reguler 40 Menit"
              className="w-full text-xs font-semibold rounded-xl border border-slate-300 p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi / Catatan Peruntukan</label>
            <input
              type="text"
              value={templateDesc}
              onChange={(e) => setTemplateDesc(e.target.value)}
              placeholder="Contoh: Digunakan untuk jadwal reguler Senin - Jumat"
              className="w-full text-xs font-semibold rounded-xl border border-slate-300 p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Parameter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* 1. Durasi JP */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Durasi 1 JP (Menit)</span>
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="15"
                max="90"
                value={jpMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10) || 40;
                  setJpMinutes(val);
                }}
                className="w-full text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-slate-800"
              />
            </div>
            {/* Quick Presets */}
            <div className="flex items-center gap-1 pt-1">
              {[35, 40, 45, 50].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setJpMinutes(m);
                    handleRecalculateTemplateTimes(m);
                  }}
                  className={`flex-1 text-[10px] font-bold py-1 rounded border transition-all ${
                    jpMinutes === m
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          {/* 2. Jam Mulai Sekolah */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-indigo-600" />
              <span>Jam Mulai Sekolah</span>
            </label>
            <input
              type="text"
              value={dayStartTime}
              onChange={(e) => setDayStartTime(e.target.value)}
              placeholder="07.00"
              className="w-full text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-slate-800 font-mono text-center"
            />
            <p className="text-[10px] text-slate-500">Format: 07.00 WIB</p>
          </div>

          {/* 3. Istirahat 1 */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Istirahat 1 (Menit)</span>
            </label>
            <input
              type="number"
              min="5"
              max="60"
              value={break1Minutes}
              onChange={(e) => setBreak1Minutes(parseInt(e.target.value, 10) || 20)}
              className="w-full text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-slate-800 text-center"
            />
            <p className="text-[10px] text-slate-500">Istirahat Pagi (Slot 4)</p>
          </div>

          {/* 4. Istirahat 2 */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Istirahat 2 (Menit)</span>
            </label>
            <input
              type="number"
              min="0"
              max="90"
              value={break2Minutes}
              onChange={(e) => setBreak2Minutes(parseInt(e.target.value, 10) || 30)}
              className="w-full text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-slate-800 text-center"
            />
            <p className="text-[10px] text-slate-500">Ishoma Siang (Slot 8)</p>
          </div>

          {/* 5. Slot & Hari Controls */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Hitung Ulang Jam</span>
            </label>
            <button
              type="button"
              onClick={() => handleRecalculateTemplateTimes()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs p-2 rounded-lg transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recalculate Jam</span>
            </button>
            <p className="text-[10px] text-slate-500 text-center">Terapkan urutan jam otomatis</p>
          </div>
        </div>

        {/* Days & Slot Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-100/80 p-3.5 rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Hari Sekolah Active</label>
              <select
                value={numDays}
                onChange={(e) => {
                  const days = parseInt(e.target.value, 10);
                  setNumDays(days);
                }}
                className="text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-slate-800"
              >
                <option value={5}>5 Hari (Senin - Jumat)</option>
                <option value={6}>6 Hari (Senin - Sabtu)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Jumlah Slot / Hari</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="4"
                  max="12"
                  value={slotCountInput}
                  onChange={(e) => setSlotCountInput(e.target.value)}
                  className="w-16 text-xs font-bold rounded-lg border border-slate-300 p-2 bg-white text-center"
                />
                <button
                  type="button"
                  onClick={handleApplySlotCount}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-lg transition-all shadow-xs cursor-pointer"
                >
                  Terapkan Jumlah Slot
                </button>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-slate-500">Total Slot Dibuat:</span>
            <span className="text-sm font-extrabold text-indigo-700 ml-2">
              {activeDays.length * (parseInt(slotCountInput, 10) || 8)} Slot Matriks
            </span>
          </div>
        </div>

        {/* Categories Legend */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 mr-2">Pilihan Kategori Slot:</span>
          {(Object.keys(SLOT_TYPE_LABELS) as SlotType[]).map((typeKey) => {
            const meta = SLOT_TYPE_LABELS[typeKey];
            return (
              <span
                key={typeKey}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${meta.badgeClass}`}
              >
                <span>{meta.icon}</span>
                <span>{meta.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* ================= SECTION 3: MATRIKS TEMPLATE SLOT PER HARI ================= */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <span> Matriks Template Slot Waktu per Hari</span>
            <span className="text-xs font-normal text-slate-500">
              (Klik pada slot untuk mengubah jenis aktivitas)
            </span>
          </h3>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
            {activeDays.length} Hari Aktif
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-100/80 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="p-3 w-24 text-center border-r border-slate-200">Jam Ke-</th>
                <th className="p-3 w-36 text-center border-r border-slate-200">Waktu (WIB)</th>
                {activeDays.map((day) => (
                  <th key={day.index} className="p-3 text-center border-r border-slate-200">
                    {day.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs font-medium">
              {Array.from({ length: Math.max(...slots.map((s) => s.slotIndex), -1) + 1 || 8 }).map((_, slotIdx) => {
                const sampleSlot = slots.find((s) => s.slotIndex === slotIdx);

                return (
                  <tr key={slotIdx} className="hover:bg-slate-50/80 transition-colors">
                    {/* Slot Number */}
                    <td className="p-3 text-center border-r border-slate-200 font-bold text-slate-700 bg-slate-50/50">
                      Jam Ke-{slotIdx + 1}
                    </td>

                    {/* Time Input */}
                    <td className="p-2 border-r border-slate-200 text-center bg-slate-50/30">
                      <div className="flex items-center justify-center space-x-1">
                        <input
                          type="text"
                          value={sampleSlot?.startTime || '07.00'}
                          onChange={(e) =>
                            handleUpdateSlotTime(
                              slotIdx,
                              e.target.value,
                              sampleSlot?.endTime || '07.45'
                            )
                          }
                          className="w-14 text-center font-mono text-[11px] bg-white rounded border border-slate-300 p-1 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="text-slate-400">-</span>
                        <input
                          type="text"
                          value={sampleSlot?.endTime || '07.45'}
                          onChange={(e) =>
                            handleUpdateSlotTime(
                              slotIdx,
                              sampleSlot?.startTime || '07.00',
                              e.target.value
                            )
                          }
                          className="w-14 text-center font-mono text-[11px] bg-white rounded border border-slate-300 p-1 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </td>

                    {/* Day Slots */}
                    {activeDays.map((day) => {
                      const slotCfg = slots.find(
                        (s) => s.dayIndex === day.index && s.slotIndex === slotIdx
                      );

                      const currentType = slotCfg?.slotType || 'kbm';
                      const meta = SLOT_TYPE_LABELS[currentType];
                      const slotKey = `${day.index}_${slotIdx}`;
                      const isEditing = editingSlotKey === slotKey;

                      return (
                        <td key={day.index} className="p-2 border-r border-slate-200 relative">
                          {/* Slot Button */}
                          <button
                            onClick={() => setEditingSlotKey(isEditing ? null : slotKey)}
                            className={`w-full p-2.5 rounded-xl border text-center transition-all shadow-2xs hover:shadow-md flex flex-col items-center justify-center space-y-1 ${meta.badgeClass} ${
                              isEditing ? 'ring-2 ring-indigo-500 scale-105 z-10' : ''
                            }`}
                          >
                            <span className="text-base">{meta.icon}</span>
                            <span className="font-bold text-[11px] leading-tight line-clamp-1">
                              {slotCfg?.label || meta.label}
                            </span>
                          </button>

                          {/* Dropdown Popover */}
                          {isEditing && (
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 text-left animate-in fade-in zoom-in-95">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 border-b pb-1">
                                Pilih Kategori Slot ({day.name} Jam ke-{slotIdx + 1})
                              </div>
                              <div className="space-y-1">
                                {(Object.keys(SLOT_TYPE_LABELS) as SlotType[]).map((typeKey) => {
                                  const optionMeta = SLOT_TYPE_LABELS[typeKey];
                                  const isSelected = currentType === typeKey;

                                  return (
                                    <button
                                      key={typeKey}
                                      onClick={() =>
                                        handleUpdateSlotType(day.index, slotIdx, typeKey)
                                      }
                                      className={`w-full text-left p-2 rounded-xl flex items-center space-x-2.5 text-xs font-medium transition-all ${
                                        isSelected
                                          ? 'bg-indigo-600 text-white font-bold'
                                          : 'hover:bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      <span className="text-base">{optionMeta.icon}</span>
                                      <div className="flex-1">
                                        <div className="font-semibold">{optionMeta.label}</div>
                                        <div
                                          className={`text-[10px] ${
                                            isSelected ? 'text-indigo-100' : 'text-slate-400'
                                          }`}
                                        >
                                          {optionMeta.description}
                                        </div>
                                      </div>
                                      {isSelected && <Check className="w-4 h-4 ml-auto" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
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
      </div>
    </div>
  );
};
