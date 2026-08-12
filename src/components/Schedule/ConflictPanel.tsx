import React, { useState } from 'react';
import { ClashWarning, SCHOOL_DAYS } from '../../types';
import { SubjectHourDiscrepancy, ScheduleGapWarning } from '../../utils/scheduler';
import { AlertTriangle, CheckCircle, Sparkles, BookOpen, Layers, ChevronDown, ChevronUp, ArrowDownToLine } from 'lucide-react';

interface ConflictPanelProps {
  clashes: ClashWarning[];
  discrepancies?: SubjectHourDiscrepancy[];
  gaps?: ScheduleGapWarning[];
  totalRequired: number;
  totalAssigned: number;
  onGenerateAuto: () => void;
  onCompactSchedule?: () => void;
}

export const ConflictPanel: React.FC<ConflictPanelProps> = ({
  clashes,
  discrepancies = [],
  gaps = [],
  totalRequired,
  totalAssigned,
  onGenerateAuto,
  onCompactSchedule,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'clashes' | 'gaps' | 'kurang' | 'kelebihan'>('all');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const kurangList = discrepancies.filter((d) => d.status === 'kurang');
  const kelebihanList = discrepancies.filter((d) => d.status === 'kelebihan');

  const hasIssues = clashes.length > 0 || gaps.length > 0 || kurangList.length > 0 || kelebihanList.length > 0;
  const isPerfect = !hasIssues && totalAssigned >= totalRequired && totalRequired > 0;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Status indicator */}
        <div className="flex items-start space-x-3">
          {isPerfect ? (
            <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-700 shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
          ) : clashes.length > 0 ? (
            <div className="bg-red-100 p-2.5 rounded-xl text-red-700 shrink-0 animate-bounce">
              <AlertTriangle className="w-6 h-6" />
            </div>
          ) : (
            <div className="bg-amber-100 p-2.5 rounded-xl text-amber-700 shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
          )}

          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                Status Validasi Jadwal Pelajaran
              </h3>
              {isPerfect ? (
                <span className="bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  100% Anti Bentrok & Pas Jam
                </span>
              ) : (
                <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Memerlukan Penyesuaian
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Total Target Data Dasar: <span className="font-bold text-slate-800">{totalRequired} JP</span> | Terjadwal:{' '}
              <span className="font-bold text-indigo-600">{totalAssigned} JP</span> ({Math.round((totalAssigned / (totalRequired || 1)) * 100)}%)
            </p>
          </div>
        </div>

        {/* Badges & Action */}
        <div className="flex items-center space-x-2.5 flex-wrap gap-y-2">
          {clashes.length > 0 && (
            <div className="bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl text-red-800 text-xs font-bold flex items-center space-x-1.5">
              <span>⚠️</span>
              <span>{clashes.length} Bentrok Guru</span>
            </div>
          )}

          {gaps.length > 0 && (
            <div className="bg-sky-50 border border-sky-300 px-3 py-1.5 rounded-xl text-sky-900 text-xs font-bold flex items-center space-x-1.5">
              <span>⏳</span>
              <span>{gaps.length} Kelas Ada Jam Kosong di Tengah</span>
            </div>
          )}

          {kurangList.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-xl text-amber-900 text-xs font-bold flex items-center space-x-1.5">
              <span>📉</span>
              <span>{kurangList.length} Mapel Kurang Jam</span>
            </div>
          )}

          {kelebihanList.length > 0 && (
            <div className="bg-purple-50 border border-purple-300 px-3 py-1.5 rounded-xl text-purple-900 text-xs font-bold flex items-center space-x-1.5">
              <span>📈</span>
              <span>{kelebihanList.length} Mapel Kelebihan Jam</span>
            </div>
          )}

          {gaps.length > 0 && onCompactSchedule && (
            <button
              onClick={onCompactSchedule}
              className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
              title="Rapatkan semua jam pelajaran ke awal hari dan simpan jam kosong di akhir hari"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Rapatkan Jam (Simpan di Akhir)</span>
            </button>
          )}

          {!isPerfect && (
            <button
              onClick={onGenerateAuto}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto Fix & Re-Generate</span>
            </button>
          )}

          {hasIssues && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-xl bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              title={isExpanded ? 'Sembunyikan Rincian' : 'Tampilkan Rincian'}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Expanded Issues Breakdown List */}
      {hasIssues && isExpanded && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          
          {/* Sub-tab filter buttons */}
          <div className="flex items-center space-x-2 text-xs font-bold overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Ringkasan
            </button>
            {clashes.length > 0 && (
              <button
                onClick={() => setActiveTab('clashes')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'clashes'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                🚨 Bentrok Guru ({clashes.length})
              </button>
            )}
            {gaps.length > 0 && (
              <button
                onClick={() => setActiveTab('gaps')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'gaps'
                    ? 'bg-sky-600 text-white'
                    : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
                }`}
              >
                ⏳ Jam Kosong Di Tengah ({gaps.length})
              </button>
            )}
            {kurangList.length > 0 && (
              <button
                onClick={() => setActiveTab('kurang')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'kurang'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                📉 Kurang Jam ({kurangList.length})
              </button>
            )}
            {kelebihanList.length > 0 && (
              <button
                onClick={() => setActiveTab('kelebihan')}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeTab === 'kelebihan'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                }`}
              >
                📈 Kelebihan Jam ({kelebihanList.length})
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            
            {/* 1. Clashes */}
            {(activeTab === 'all' || activeTab === 'clashes') &&
              clashes.map((c, idx) => {
                const day = SCHOOL_DAYS.find((d) => d.index === c.dayIndex);
                return (
                  <div
                    key={`clash-${idx}`}
                    className="bg-red-50/90 border border-red-300 p-3 rounded-xl text-xs text-red-900 font-medium space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between font-bold text-red-800">
                      <span>⚠️ BENTROK GURU</span>
                      <span>Hari {day?.name}, Jam ke-{c.slotIndex + 1}</span>
                    </div>
                    <div>{c.description}</div>
                  </div>
                );
              })}

            {/* 1.5. Gaps */}
            {(activeTab === 'all' || activeTab === 'gaps') &&
              gaps.map((g, idx) => {
                const day = SCHOOL_DAYS.find((d) => d.index === g.dayIndex);
                return (
                  <div
                    key={`gap-${idx}`}
                    className="bg-sky-50/90 border border-sky-300 p-3 rounded-xl text-xs text-sky-950 font-medium space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between font-bold text-sky-900">
                      <span>⏳ JAM KOSONG DI TENGAH</span>
                      <span>Hari {day?.name} — Kelas {g.className}</span>
                    </div>
                    <div>{g.description}</div>
                  </div>
                );
              })}

            {/* 2. Kurang Jam */}
            {(activeTab === 'all' || activeTab === 'kurang') &&
              kurangList.map((item, idx) => (
                <div
                  key={`kurang-${idx}`}
                  className="bg-amber-50/90 border border-amber-300 p-3 rounded-xl text-xs text-amber-950 font-medium space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-amber-900">
                    <span className="flex items-center gap-1.5">
                      <span>📉</span>
                      <span>Kelas {item.className} — {item.subjectName} ({item.subjectCode})</span>
                    </span>
                    <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase">
                      Kurang {Math.abs(item.diff)} JP
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-800 flex items-center justify-between">
                    <span>
                      Guru: <strong className="text-amber-950">{item.teacherName || 'Belum diisi'}</strong>
                    </span>
                    <span>
                      Terjadwal: <strong className="text-amber-950">{item.actualHours}</strong> dari target <strong className="text-amber-950">{item.targetHours} JP</strong>
                    </span>
                  </div>
                </div>
              ))}

            {/* 3. Kelebihan Jam */}
            {(activeTab === 'all' || activeTab === 'kelebihan') &&
              kelebihanList.map((item, idx) => (
                <div
                  key={`kelebihan-${idx}`}
                  className="bg-purple-50/90 border border-purple-300 p-3 rounded-xl text-xs text-purple-950 font-medium space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between font-bold text-purple-900">
                    <span className="flex items-center gap-1.5">
                      <span>📈</span>
                      <span>Kelas {item.className} — {item.subjectName} ({item.subjectCode})</span>
                    </span>
                    <span className="bg-purple-200 text-purple-900 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase">
                      Kelebihan {item.diff} JP
                    </span>
                  </div>
                  <div className="text-[11px] text-purple-800 flex items-center justify-between">
                    <span>
                      Guru: <strong className="text-purple-950">{item.teacherName || 'Belum diisi'}</strong>
                    </span>
                    <span>
                      Terjadwal: <strong className="text-purple-950">{item.actualHours}</strong> dari target <strong className="text-purple-950">{item.targetHours} JP</strong>
                    </span>
                  </div>
                </div>
              ))}

          </div>
        </div>
      )}
    </div>
  );
};

