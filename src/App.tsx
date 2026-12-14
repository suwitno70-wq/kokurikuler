import React, { useEffect, useState } from 'react';
import { ActivityBankView } from './components/ActivityBankView';
import { FrameworkGuideView } from './components/FrameworkGuideView';
import { HistoryView } from './components/HistoryView';
import { RdmResultStage, ResultTab } from './components/RdmResultStage';
import { TeacherInputPanel } from './components/TeacherInputPanel';
import { GeneratedRdmPlan, TeacherInput } from './data/curriculumFramework';

type ActivePage = 'generator' | 'bank' | 'panduan' | 'riwayat';

const STORAGE_KEY = 'kokurikuler_rdm_pro_history_v1';

const DEFAULT_INPUT: TeacherInput = {
  madrasahName: '',
  academicYear: '2026/2027',
  grade: 'Kelas 4',
  semester: 'Semester 1 (Ganjil)',
  activityNameOrTheme: '',
  activityForm: '',
  productOrResult: '',
  preferredDpl: [],
  preferredKbc: [],
};

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('generator');
  const [resultTab, setResultTab] = useState<ResultTab>('rancangan');
  const [input, setInput] = useState<TeacherInput>(DEFAULT_INPUT);
  const [currentPlan, setCurrentPlan] = useState<GeneratedRdmPlan | null>(null);
  const [history, setHistory] = useState<GeneratedRdmPlan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as GeneratedRdmPlan[]) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const handleGenerate = async () => {
    if (!input.activityNameOrTheme.trim()) {
      setError('Mohon isi nama atau tema kegiatan kokurikuler terlebih dahulu.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setActivePage('generator');

    try {
      const response = await fetch('/api/generate-rdm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const rawText = await response.text();
      let data: Record<string, any> = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `Server mengembalikan respons non-JSON (status ${response.status}). Silakan coba lagi beberapa saat lagi.`,
        );
      }
      if (!response.ok) {
        throw new Error(data.error || 'Gagal menyusun rancangan kokurikuler.');
      }

      const newPlan: GeneratedRdmPlan = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        input: { ...input },
        namaKegiatan: data.namaKegiatan,
        temaKegiatan: data.temaKegiatan,
        latarBelakang: data.latarBelakang,
        tujuanKegiatan: data.tujuanKegiatan || [],
        deskripsiPelaksanaan: data.deskripsiPelaksanaan,
        dplTerpilih: data.dplTerpilih || [],
        penjelasanDpl: data.penjelasanDpl || [],
        kbcTerpilih: data.kbcTerpilih || [],
        implementasiPancaCinta: data.implementasiPancaCinta || [],
        indikatorKetercapaian: data.indikatorKetercapaian || [],
        bentukAsesmenDanBukti: data.bentukAsesmenDanBukti || {
          bentukAsesmen: [],
          buktiKegiatan: [],
        },
        tahapanPelaksanaan: data.tahapanPelaksanaan || [],
        rubrikObservasi: data.rubrikObservasi || [],
        deskripsiRdmUtama: data.deskripsiRdmUtama || '',
        variasiDeskripsiRdm: data.variasiDeskripsiRdm || [],
      };

      setCurrentPlan(newPlan);
      setResultTab('rancangan');
      setHistory((prev) => [newPlan, ...prev].slice(0, 30));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyusun rancangan RDM.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoGenerate = async (contextHint?: string, overrideGrade?: string) => {
    const targetGrade = overrideGrade || input.grade || 'Kelas 4';
    setIsLoading(true);
    setError(null);
    setActivePage('generator');

    try {
      const response = await fetch('/api/auto-generate-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          grade: targetGrade,
          contextHint,
        }),
      });

      const rawText = await response.text();
      let data: Record<string, any> = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `Server mengembalikan respons non-JSON (status ${response.status}). Silakan coba lagi beberapa saat lagi.`,
        );
      }
      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat kegiatan otomatis.');
      }

      const syncedInput: TeacherInput = {
        ...input,
        grade: targetGrade,
        activityNameOrTheme: data.namaKegiatan || '',
        activityForm: data.suggestedActivityForm || data.deskripsiPelaksanaan || '',
        productOrResult: data.suggestedProduct || '',
      };
      setInput(syncedInput);

      const newPlan: GeneratedRdmPlan = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        input: syncedInput,
        namaKegiatan: data.namaKegiatan,
        temaKegiatan: data.temaKegiatan,
        latarBelakang: data.latarBelakang,
        tujuanKegiatan: data.tujuanKegiatan || [],
        deskripsiPelaksanaan: data.deskripsiPelaksanaan,
        dplTerpilih: data.dplTerpilih || [],
        penjelasanDpl: data.penjelasanDpl || [],
        kbcTerpilih: data.kbcTerpilih || [],
        implementasiPancaCinta: data.implementasiPancaCinta || [],
        indikatorKetercapaian: data.indikatorKetercapaian || [],
        bentukAsesmenDanBukti: data.bentukAsesmenDanBukti || {
          bentukAsesmen: [],
          buktiKegiatan: [],
        },
        tahapanPelaksanaan: data.tahapanPelaksanaan || [],
        rubrikObservasi: data.rubrikObservasi || [],
        deskripsiRdmUtama: data.deskripsiRdmUtama || '',
        variasiDeskripsiRdm: data.variasiDeskripsiRdm || [],
      };

      setCurrentPlan(newPlan);
      setResultTab('rancangan');
      setHistory((prev) => [newPlan, ...prev].slice(0, 30));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat kegiatan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setInput(DEFAULT_INPUT);
    setError(null);
  };

  const handleCreateNew = () => {
    setInput(DEFAULT_INPUT);
    setCurrentPlan(null);
    setError(null);
    setActivePage('generator');
    setResultTab('rancangan');
  };

  const handleNavClick = (page: ActivePage) => {
    setActivePage(page);
  };

  const handleUpdatePrimaryRdm = (newDescription: string) => {
    if (!currentPlan) return;
    const updated = { ...currentPlan, deskripsiRdmUtama: newDescription };
    setCurrentPlan(updated);
    setHistory((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleSelectHistory = (plan: GeneratedRdmPlan) => {
    setCurrentPlan(plan);
    setInput(plan.input);
    setActivePage('generator');
    setResultTab('rancangan');
    setError(null);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentPlan?.id === id) {
      setCurrentPlan(null);
    }
  };

  const isWorkspaceView = activePage === 'generator';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: Strict 3-zone contract */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('generator')}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 text-left"
          >
            Kokurikuler RDM Pro
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleNavClick('generator')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'generator'
                  ? 'border-emerald-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Generator
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('bank')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'bank'
                  ? 'border-emerald-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Bank Kegiatan
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('panduan')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'panduan'
                  ? 'border-emerald-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Panduan DPL &amp; KBC
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('riwayat')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'riwayat'
                  ? 'border-emerald-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Riwayat
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleAutoGenerate()}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Buat Otomatis
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {(
            [
              ['generator', 'Generator'],
              ['bank', 'Bank Kegiatan'],
              ['panduan', 'Panduan DPL & KBC'],
              ['riwayat', 'Riwayat'],
            ] as [ActivePage, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleNavClick(key)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                activePage === key ? 'text-emerald-700 font-semibold' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isWorkspaceView && (
          <div className="space-y-6">
            {/* Editorial Intro Bar */}
            <div className="max-w-3xl space-y-1.5 no-print">
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                <span>Madrasah Ibtidaiyah Kelas 1–6</span>
                <span aria-hidden="true">·</span>
                <span>Kurikulum Berbasis Cinta (KBC)</span>
                <span aria-hidden="true">·</span>
                <span>8 Dimensi Profil Lulusan (DPL)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Penyusun Perencanaan dan Deskripsi Kokurikuler RDM
              </h1>
            </div>

            {/* 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-6 no-print">
                <TeacherInputPanel
                  input={input}
                  onChange={setInput}
                  onSubmit={handleGenerate}
                  onAutoGenerate={(hint) => handleAutoGenerate(hint)}
                  onReset={handleReset}
                  isLoading={isLoading}
                  error={error}
                />
              </div>

              <div className="lg:col-span-7">
                <RdmResultStage
                  plan={currentPlan}
                  isLoading={isLoading}
                  activeTab={resultTab}
                  onTabChange={setResultTab}
                  onUpdatePrimaryRdm={handleUpdatePrimaryRdm}
                  onAutoGenerate={(g) => handleAutoGenerate(undefined, g)}
                  onSelectPresetPlan={handleSelectHistory}
                />
              </div>
            </div>
          </div>
        )}

        {activePage === 'bank' && (
          <ActivityBankView
            onSelectPlan={handleSelectHistory}
            onAutoGenerate={(grade) => handleAutoGenerate(undefined, grade)}
          />
        )}

        {activePage === 'panduan' && (
          <FrameworkGuideView onStartWithFocus={() => setActivePage('generator')} />
        )}

        {activePage === 'riwayat' && (
          <HistoryView
            items={history}
            onSelect={handleSelectHistory}
            onDelete={handleDeleteHistory}
            onCreateNew={handleCreateNew}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Kokurikuler RDM Pro · Integrasi KBC &amp; DPL Madrasah Ibtidaiyah</span>
          <span>Data tersimpan lokal pada peramban Anda</span>
        </div>
      </footer>
    </div>
  );
}
