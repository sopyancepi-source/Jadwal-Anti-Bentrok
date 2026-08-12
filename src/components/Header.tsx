import React from 'react';
import { Calendar, Sparkles, RefreshCw, Download, Printer, Database, Sliders, Layers } from 'lucide-react';

interface HeaderProps {
  activeTab: 'schedule' | 'master' | 'slots';
  setActiveTab: (tab: 'schedule' | 'master' | 'slots') => void;
  onGenerateAuto: () => void;
  onLoadPreset: () => void;
  onExportExcel: () => void;
  onExportJSON: () => void;
  onImportJSON: () => void;
  onPrint: () => void;
  isGenerating: boolean;
  clashCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onGenerateAuto,
  onLoadPreset,
  onExportExcel,
  onExportJSON,
  onImportJSON,
  onPrint,
  isGenerating,
  clashCount,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-3 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-sky-400 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold tracking-tight text-white">JadwalAntiBentrok</h1>
                <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2 py-0.5 rounded-full font-medium border border-indigo-500/30">
                  SMP (Kelas 7, 8 & 9)
                </span>
              </div>
              <p className="text-xs text-slate-400">Penyusun Jadwal Otomatis & Manual Bebas Bentrok</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'schedule'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Jadwal Pelajaran</span>
              {clashCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                  {clashCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('slots')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'slots'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Setting Slot Waktu</span>
            </button>

            <button
              onClick={() => setActiveTab('master')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'master'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Data Dasar (Guru & Mapel)</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 flex-wrap">
            <button
              onClick={onGenerateAuto}
              disabled={isGenerating}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold shadow-md shadow-emerald-900/20 active:scale-95 transition-all disabled:opacity-50"
              title="Generate Otomatis Jadwal Anti Bentrok"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Proses...' : 'Generate Otomatis'}</span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-medium transition-all"
              title="Cetak Jadwal (PDF / Print)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cetak</span>
            </button>

            <button
              onClick={onExportExcel}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-medium transition-all"
              title="Export ke Excel (.xlsx)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Excel</span>
            </button>

            <button
              onClick={onLoadPreset}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 px-3 py-2 rounded-lg text-xs font-medium transition-all"
              title="Muat Data Preset SMP"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Reset / Preset SMP</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
