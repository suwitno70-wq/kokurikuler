import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import {
  DPL_DIMENSIONS,
  GRADE_OPTIONS,
  KBC_VALUES,
  TeacherInput,
} from '../data/curriculumFramework';

interface TeacherInputPanelProps {
  input: TeacherInput;
  onChange: (next: TeacherInput) => void;
  onSubmit: () => void;
  onAutoGenerate: (contextHint?: string) => void;
  onReset: () => void;
  isLoading: boolean;
  error: string | null;
}

export const TeacherInputPanel: React.FC<TeacherInputPanelProps> = ({
  input,
  onChange,
  onSubmit,
  onAutoGenerate,
  onReset,
  isLoading,
  error,
}) => {
  const [inputMode, setInputMode] = useState<'auto' | 'manual'>('auto');
  const [contextHint, setContextHint] = useState('');
  const [showAlignmentOptions, setShowAlignmentOptions] = useState(false);

  const selectedGradeMeta = GRADE_OPTIONS.find((g) => g.value === input.grade);

  const handleFieldChange = <K extends keyof TeacherInput>(field: K, value: TeacherInput[K]) => {
    onChange({ ...input, [field]: value });
  };

  const toggleDpl = (name: string) => {
    const exists = input.preferredDpl.includes(name);
    if (exists) {
      handleFieldChange(
        'preferredDpl',
        input.preferredDpl.filter((item) => item !== name),
      );
      return;
    }
    if (input.preferredDpl.length >= 4) return;
    handleFieldChange('preferredDpl', [...input.preferredDpl, name]);
  };

  const toggleKbc = (name: string) => {
    const exists = input.preferredKbc.includes(name);
    if (exists) {
      handleFieldChange(
        'preferredKbc',
        input.preferredKbc.filter((item) => item !== name),
      );
      return;
    }
    if (input.preferredKbc.length >= 3) return;
    handleFieldChange('preferredKbc', [...input.preferredKbc, name]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMode === 'auto') {
      onAutoGenerate(contextHint);
    } else {
      onSubmit();
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 no-print"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Penyusun Kegiatan MI</h2>
          <p className="text-xs text-slate-600 mt-1">
            Buat kegiatan otomatis sesuai panduan KBC &amp; DPL atau tulis rencana Anda sendiri.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          title="Kosongkan formulir"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Segmented Mode Selector */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setInputMode('auto')}
          className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            inputMode === 'auto'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Buat Otomatis (AI)
        </button>
        <button
          type="button"
          onClick={() => setInputMode('manual')}
          className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            inputMode === 'manual'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Isi Kegiatan Sendiri
        </button>
      </div>

      {/* Pilihan Kelas MI (Selalu Utama) */}
      <div>
        <label className="block text-sm font-medium text-slate-900 mb-1.5">
          Kelas Madrasah Ibtidaiyah <span className="text-red-600">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {GRADE_OPTIONS.map((g) => {
            const active = input.grade === g.value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => handleFieldChange('grade', g.value)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {g.value}
              </button>
            );
          })}
        </div>
        {selectedGradeMeta && (
          <p className="text-xs text-slate-500 mt-1.5">
            {selectedGradeMeta.phase} · {selectedGradeMeta.note}
          </p>
        )}
      </div>

      {/* Mode Otomatis */}
      {inputMode === 'auto' && (
        <div className="space-y-4 border-t border-slate-100 pt-4">
          <div>
            <label htmlFor="contextHint" className="block text-sm font-medium text-slate-900 mb-1.5">
              Fokus Tema atau Konteks Madrasah (opsional)
            </label>
            <input
              id="contextHint"
              type="text"
              value={contextHint}
              onChange={(e) => setContextHint(e.target.value)}
              placeholder="Contoh: Kegiatan Ramadhan, kebersihan lingkungan, literasi, atau kosongkan"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Kosongkan jika ingin sistem merancang topik kokurikuler terbaik secara otomatis untuk{' '}
              {input.grade}.
            </p>
          </div>
        </div>
      )}

      {/* Mode Manual */}
      {inputMode === 'manual' && (
        <div className="space-y-4 border-t border-slate-100 pt-4">
          <div>
            <label
              htmlFor="activityNameOrTheme"
              className="block text-sm font-medium text-slate-900 mb-1.5"
            >
              Nama atau Tema Kegiatan Kokurikuler <span className="text-red-600">*</span>
            </label>
            <input
              id="activityNameOrTheme"
              type="text"
              required={inputMode === 'manual'}
              value={input.activityNameOrTheme}
              onChange={(e) => handleFieldChange('activityNameOrTheme', e.target.value)}
              placeholder="Contoh: Gerakan Madrasah Hijau dan Kebun Toga"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="activityForm" className="block text-xs font-medium text-slate-700 mb-1">
              Bentuk Kegiatan / Aktivitas Peserta Didik
            </label>
            <textarea
              id="activityForm"
              rows={3}
              value={input.activityForm}
              onChange={(e) => handleFieldChange('activityForm', e.target.value)}
              placeholder="Jelaskan apa yang dilakukan siswa secara nyata (misal: kerja kelompok membersihkan halaman, memilah sampah, dan menanam tanaman obat)."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>

          <div>
            <label
              htmlFor="productOrResult"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Hasil atau Produk Kegiatan (opsional)
            </label>
            <input
              id="productOrResult"
              type="text"
              value={input.productOrResult}
              onChange={(e) => handleFieldChange('productOrResult', e.target.value)}
              placeholder="Contoh: Pot tanaman TOGA, poster kebersihan, atau jurnal ibadah"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>
        </div>
      )}

      {/* Identitas Madrasah */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="madrasahName" className="block text-xs font-medium text-slate-700 mb-1">
              Nama Madrasah
            </label>
            <input
              id="madrasahName"
              type="text"
              value={input.madrasahName}
              onChange={(e) => handleFieldChange('madrasahName', e.target.value)}
              placeholder="Contoh: MIN 1 Kota Malang"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>
          <div>
            <label htmlFor="academicYear" className="block text-xs font-medium text-slate-700 mb-1">
              Tahun Pelajaran
            </label>
            <input
              id="academicYear"
              type="text"
              value={input.academicYear}
              onChange={(e) => handleFieldChange('academicYear', e.target.value)}
              placeholder="2026/2027"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">Semester</span>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            {['Semester 1 (Ganjil)', 'Semester 2 (Genap)'].map((sem) => {
              const active = input.semester === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => handleFieldChange('semester', sem)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sem}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preferensi DPL & KBC Opsional */}
      <div className="border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => setShowAlignmentOptions((prev) => !prev)}
          className="w-full flex items-center justify-between text-left py-1 text-sm font-medium text-slate-800 hover:text-emerald-800 transition-colors"
        >
          <span>
            Preferensi DPL &amp; Panca Cinta{' '}
            <span className="text-xs font-normal text-slate-500">
              (
              {input.preferredDpl.length === 0 && input.preferredKbc.length === 0
                ? 'Otomatis oleh sistem'
                : `${input.preferredDpl.length} DPL · ${input.preferredKbc.length} KBC`}
              )
            </span>
          </span>
          {showAlignmentOptions ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showAlignmentOptions && (
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-700">
                  Pilih 2–4 DPL (opsional)
                </span>
                {input.preferredDpl.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleFieldChange('preferredDpl', [])}
                    className="text-[11px] text-emerald-700 hover:underline"
                  >
                    Otomatis
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {DPL_DIMENSIONS.map((dpl) => {
                  const selected = input.preferredDpl.includes(dpl.name);
                  const disabled = !selected && input.preferredDpl.length >= 4;
                  return (
                    <button
                      key={dpl.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleDpl(dpl.name)}
                      className={`text-left px-3 py-2 text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-medium'
                          : disabled
                            ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="truncate">
                        {dpl.number}. {dpl.name}
                      </span>
                      <span className="text-[11px] shrink-0">
                        {selected ? 'Dipilih' : 'Pilih'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-700">
                  Pilih 1–3 Nilai Panca Cinta KBC (opsional)
                </span>
                {input.preferredKbc.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleFieldChange('preferredKbc', [])}
                    className="text-[11px] text-emerald-700 hover:underline"
                  >
                    Otomatis
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {KBC_VALUES.map((kbc) => {
                  const selected = input.preferredKbc.includes(kbc.name);
                  const disabled = !selected && input.preferredKbc.length >= 3;
                  return (
                    <button
                      key={kbc.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleKbc(kbc.name)}
                      className={`text-left px-3 py-2 text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-medium'
                          : disabled
                            ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="truncate">
                        {kbc.number}. {kbc.name}
                      </span>
                      <span className="text-[11px] shrink-0">
                        {selected ? 'Dipilih' : 'Pilih'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
        >
          <span className="font-semibold">Gagal menyusun rancangan: </span>
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading || (inputMode === 'manual' && !input.activityNameOrTheme.trim())}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Menyusun Kegiatan Super Lengkap...</span>
          </>
        ) : inputMode === 'auto' ? (
          <>
            <Wand2 className="w-4 h-4" />
            <span>Buat Kegiatan Otomatis Lengkap</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Susun Rancangan &amp; Deskripsi RDM</span>
          </>
        )}
      </button>
    </form>
  );
};
