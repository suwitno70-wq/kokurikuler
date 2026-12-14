import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Loader2,
  Printer,
  Table as TableIcon,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { COMPLETE_MI_PLANS } from '../data/completeMiPlans';
import { countWords, GeneratedRdmPlan } from '../data/curriculumFramework';

export type ResultTab = 'rancangan' | 'tabel' | 'rdm';

interface RdmResultStageProps {
  plan: GeneratedRdmPlan | null;
  isLoading: boolean;
  activeTab: ResultTab;
  onTabChange: (tab: ResultTab) => void;
  onUpdatePrimaryRdm: (newDescription: string) => void;
  onAutoGenerate: (grade?: string) => void;
  onSelectPresetPlan: (plan: GeneratedRdmPlan) => void;
}

function WordCountStatus({ text }: { text: string }) {
  const words = countWords(text);
  const inRange = words >= 40 && words <= 70;
  return (
    <span
      className={`text-xs font-mono tabular-nums ${
        inRange ? 'text-emerald-700' : 'text-amber-700'
      }`}
    >
      {words} kata · {inRange ? 'Sesuai standar 40–70 kata' : 'Disarankan 40–70 kata'}
    </span>
  );
}

export const RdmResultStage: React.FC<RdmResultStageProps> = ({
  plan,
  isLoading,
  activeTab,
  onTabChange,
  onUpdatePrimaryRdm,
  onAutoGenerate,
  onSelectPresetPlan,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editableRdm, setEditableRdm] = useState('');

  // Custom student generator state
  const [studentName, setStudentName] = useState('');
  const [achievementLevel, setAchievementLevel] = useState<
    'Sangat Baik' | 'Sesuai Harapan' | 'Perlu Bimbingan'
  >('Sesuai Harapan');
  const [teacherNote, setTeacherNote] = useState('');
  const [customResult, setCustomResult] = useState('');
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    if (plan) {
      setEditableRdm(plan.deskripsiRdmUtama);
      setCustomResult('');
      setCustomError(null);
    }
  }, [plan]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const buildTableText = (p: GeneratedRdmPlan, format: 'plain' | 'markdown') => {
    const rows: [string, string][] = [
      ['Nama Kegiatan', p.namaKegiatan],
      ['Tema', p.temaKegiatan],
      ['Tujuan', p.tujuanKegiatan.map((t, i) => `${i + 1}. ${t}`).join(' ')],
      ['Pelaksanaan', p.deskripsiPelaksanaan],
      ['DPL Terpilih', p.dplTerpilih.join(', ')],
      [
        'Penjelasan DPL',
        p.penjelasanDpl.map((d) => `${d.dimension}: ${d.achievementExplanation}`).join(' | '),
      ],
      ['KBC Terpilih', p.kbcTerpilih.join(', ')],
      [
        'Implementasi Panca Cinta',
        p.implementasiPancaCinta.map((k) => `${k.valueName}: ${k.implementation}`).join(' | '),
      ],
      ['Indikator Keberhasilan', p.indikatorKetercapaian.map((ind, i) => `${i + 1}. ${ind}`).join(' ')],
      [
        'Asesmen',
        `Bentuk: ${p.bentukAsesmenDanBukti.bentukAsesmen.join(', ')}. Bukti: ${p.bentukAsesmenDanBukti.buktiKegiatan.join(', ')}.`,
      ],
      ['Deskripsi RDM', editableRdm || p.deskripsiRdmUtama],
    ];

    if (format === 'markdown') {
      const header = '| Komponen | Hasil Generator |\n|---|---|';
      const body = rows
        .map(([k, v]) => `| ${k} | ${v.replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`)
        .join('\n');
      return `${header}\n${body}`;
    }

    return rows.map(([k, v]) => `${k}\t${v.replace(/\n/g, ' ')}`).join('\n');
  };

  const handleCustomizeForStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    setIsCustomizing(true);
    setCustomError(null);
    try {
      const res = await fetch('/api/customize-rdm-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          achievementLevel,
          teacherNote,
          namaKegiatan: plan.namaKegiatan,
          grade: plan.input.grade,
          dplTerpilih: plan.dplTerpilih,
          kbcTerpilih: plan.kbcTerpilih,
        }),
      });
      const rawText = await res.text();
      let data: { description?: string; error?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `Server mengembalikan respons non-JSON (status ${res.status}). Silakan coba lagi.`,
        );
      }
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyesuaikan deskripsi siswa.');
      }
      setCustomResult(data.description || '');
    } catch (err) {
      setCustomError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setIsCustomizing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 animate-pulse">
        <div className="space-y-2 border-b border-slate-100 pb-4">
          <div className="h-6 bg-slate-200 rounded w-2/3" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
        </div>
        <div className="space-y-4">
          <div className="h-24 bg-slate-100 rounded-lg" />
          <div className="h-32 bg-slate-100 rounded-lg" />
          <div className="h-28 bg-slate-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              Siap Menyusun Kegiatan Kokurikuler KBC &amp; DPL Tingkat MI
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pilih kelas di sebelah kiri lalu klik <strong>Buat Kegiatan Otomatis Lengkap</strong>,
              atau langsung buka salah satu paket super lengkap Kelas 1–6 di bawah ini untuk
              mendapatkan 12 komponen, tahapan pelaksanaan, rubrik guru, tabel RDM, dan deskripsi
              siap salin 40–70 kata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAutoGenerate()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-4 h-4" />
            <span>Buat Otomatis Sekarang</span>
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Paket Kegiatan Otomatis Siap Pakai (Kelas 1–6 MI)
            </h3>
            <span className="text-xs text-slate-500">Klik untuk membuka rancangan penuh</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COMPLETE_MI_PLANS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPresetPlan(preset)}
                className="text-left p-4 rounded-lg border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/30 transition-colors space-y-1.5"
              >
                <div className="text-xs font-mono text-emerald-700 font-semibold">
                  {preset.input.grade} · {preset.kbcTerpilih[0]}
                </div>
                <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                  {preset.namaKegiatan}
                </div>
                <div className="text-xs text-slate-500 line-clamp-1">
                  DPL: {preset.dplTerpilih.join(', ')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 print-only-expand">
      {/* Header Rancangan */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{plan.input.madrasahName || 'Madrasah Ibtidaiyah'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{plan.input.grade}</span>
            <span aria-hidden="true">·</span>
            <span>{plan.input.semester}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{plan.input.academicYear}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">{plan.namaKegiatan}</h2>
          <p className="text-sm text-slate-600">Tema: {plan.temaKegiatan}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => handleCopy(editableRdm || plan.deskripsiRdmUtama, 'header-rdm')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copiedId === 'header-rdm' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Deskripsi RDM</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* Tab Navigasi Hasil */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
        <button
          type="button"
          onClick={() => onTabChange('rancangan')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'rancangan'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>12 Komponen Lengkap</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('tabel')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'tabel'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TableIcon className="w-3.5 h-3.5" />
          <span>Tabel Format RDM</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('rdm')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'rdm'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Siap Salin ke RDM</span>
        </button>
      </div>

      {/* TAB 1: 12 KOMPONEN LENGKAP */}
      {activeTab === 'rancangan' && (
        <div className="space-y-6">
          {/* 01-03 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-100 pb-6">
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                01–02. Nama & Tema Kegiatan
              </span>
              <p className="text-sm font-semibold text-slate-900">{plan.namaKegiatan}</p>
              <p className="text-sm text-slate-600">{plan.temaKegiatan}</p>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                03. Latar Belakang Kegiatan
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">{plan.latarBelakang}</p>
            </div>
          </div>

          {/* 04 & 05 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-100 pb-6">
            <div className="space-y-2">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                04. Tujuan Kegiatan
              </span>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {plan.tujuanKegiatan.map((tujuan, i) => (
                  <li key={i} className="leading-relaxed">
                    {tujuan}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                05. Deskripsi Pelaksanaan Kegiatan
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">{plan.deskripsiPelaksanaan}</p>
            </div>
          </div>

          {/* 06 & 07: DPL */}
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <div className="space-y-1">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                06–07. Dimensi Profil Lulusan (DPL) Relevan & Ketercapaian
              </span>
              <p className="text-xs text-slate-500">
                Terpilih {plan.dplTerpilih.length} dimensi: {plan.dplTerpilih.join(' · ')}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.penjelasanDpl.map((item, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <h4 className="text-sm font-semibold text-slate-900">{item.dimension}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.achievementExplanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 08 & 09: KBC */}
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <div className="space-y-1">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                08–09. Nilai Kurikulum Berbasis Cinta (KBC) & Implementasi Panca Cinta
              </span>
              <p className="text-xs text-slate-500">
                Terpilih {plan.kbcTerpilih.length} nilai: {plan.kbcTerpilih.join(' · ')}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.implementasiPancaCinta.map((item, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <h4 className="text-sm font-semibold text-slate-900">{item.valueName}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.implementation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 10 & 11: Indikator & Asesmen */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-100 pb-6">
            <div className="space-y-2">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                10. Indikator Ketercapaian Peserta Didik
              </span>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {plan.indikatorKetercapaian.map((ind, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {ind}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                11. Bentuk Asesmen dan Bukti Kegiatan
              </span>
              <div className="space-y-2 text-sm text-slate-700">
                <div>
                  <span className="font-semibold text-slate-900 block text-xs mb-1">
                    Bentuk Asesmen:
                  </span>
                  <ul className="list-disc pl-4 space-y-1">
                    {plan.bentukAsesmenDanBukti.bentukAsesmen.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 block text-xs mb-1">
                    Bukti Kegiatan:
                  </span>
                  <ul className="list-disc pl-4 space-y-1">
                    {plan.bentukAsesmenDanBukti.buktiKegiatan.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Tahapan Pelaksanaan Rinci */}
          {plan.tahapanPelaksanaan && plan.tahapanPelaksanaan.length > 0 && (
            <div className="space-y-3 border-b border-slate-100 pb-6">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                Panduan Praktis Guru · Tahapan Pelaksanaan di Madrasah
              </span>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Tahap</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        Durasi
                      </th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Peran Guru</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900">
                        Aktivitas Peserta Didik
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {plan.tahapanPelaksanaan.map((stage, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-3 font-medium text-slate-900 align-top">
                          {stage.tahap}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600 align-top whitespace-nowrap">
                          {stage.durasi}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 align-top leading-relaxed">
                          {stage.aktivitasGuru}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 align-top leading-relaxed">
                          {stage.aktivitasSiswa}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Rubrik Observasi Guru */}
          {plan.rubrikObservasi && plan.rubrikObservasi.length > 0 && (
            <div className="space-y-3 border-b border-slate-100 pb-6">
              <span className="text-xs font-mono text-emerald-700 font-medium">
                Rubrik Observasi Penilaian Guru MI
              </span>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Aspek Dinilai</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Perlu Bimbingan</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Sesuai Harapan</th>
                      <th className="py-2.5 px-3 font-semibold text-slate-900">Sangat Baik</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {plan.rubrikObservasi.map((rubric, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-3 font-medium text-slate-900 align-top">
                          {rubric.aspek}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 align-top leading-relaxed">
                          {rubric.perluBimbingan}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 align-top leading-relaxed">
                          {rubric.sesuaiHarapan}
                        </td>
                        <td className="py-2.5 px-3 text-slate-800 align-top leading-relaxed">
                          {rubric.sangatBaik}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12: Deskripsi RDM Ringkas */}
          <div className="p-5 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-emerald-800 font-semibold">
                12. Deskripsi Hasil Kegiatan untuk RDM
              </span>
              <WordCountStatus text={editableRdm} />
            </div>
            <p className="text-sm text-slate-900 leading-relaxed">{editableRdm}</p>
            <div className="flex items-center gap-3 pt-1 no-print">
              <button
                type="button"
                onClick={() => handleCopy(editableRdm, 'tab1-rdm')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
              >
                {copiedId === 'tab1-rdm' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Berhasil Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin ke Papan Klip</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('rdm')}
                className="text-xs font-medium text-emerald-800 hover:underline"
              >
                Lihat variasi tingkat capaian & sesuaikan nama siswa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TABEL FORMAT HASIL AKHIR RDM (BAGIAN F) */}
      {activeTab === 'tabel' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <p className="text-xs text-slate-600">
              Tabel ringkas sesuai format standar pengisian kokurikuler RDM.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(buildTableText(plan, 'plain'), 'copy-table-tsv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                {copiedId === 'copy-table-tsv' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Tersalin (Word/Excel)</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin untuk Word/Excel</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(buildTableText(plan, 'markdown'), 'copy-table-md')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                {copiedId === 'copy-table-md' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Tersalin (Markdown)</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Markdown</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold text-slate-900 w-48 align-top">
                    Komponen
                  </th>
                  <th className="py-3 px-4 font-semibold text-slate-900 align-top">
                    Hasil Generator
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Nama Kegiatan</td>
                  <td className="py-3 px-4 text-slate-700 align-top">{plan.namaKegiatan}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Tema</td>
                  <td className="py-3 px-4 text-slate-700 align-top">{plan.temaKegiatan}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Tujuan</td>
                  <td className="py-3 px-4 text-slate-700 align-top">
                    <ol className="list-decimal pl-4 space-y-1">
                      {plan.tujuanKegiatan.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ol>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Pelaksanaan</td>
                  <td className="py-3 px-4 text-slate-700 align-top leading-relaxed">
                    {plan.deskripsiPelaksanaan}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">DPL Terpilih</td>
                  <td className="py-3 px-4 text-slate-700 align-top">
                    {plan.dplTerpilih.join(', ')}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Penjelasan DPL</td>
                  <td className="py-3 px-4 text-slate-700 align-top space-y-2">
                    {plan.penjelasanDpl.map((d, i) => (
                      <div key={i}>
                        <span className="font-semibold text-slate-900">{d.dimension}: </span>
                        <span>{d.achievementExplanation}</span>
                      </div>
                    ))}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">KBC Terpilih</td>
                  <td className="py-3 px-4 text-slate-700 align-top">
                    {plan.kbcTerpilih.join(', ')}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">
                    Implementasi Panca Cinta
                  </td>
                  <td className="py-3 px-4 text-slate-700 align-top space-y-2">
                    {plan.implementasiPancaCinta.map((k, i) => (
                      <div key={i}>
                        <span className="font-semibold text-slate-900">{k.valueName}: </span>
                        <span>{k.implementation}</span>
                      </div>
                    ))}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">
                    Indikator Keberhasilan
                  </td>
                  <td className="py-3 px-4 text-slate-700 align-top">
                    <ul className="list-disc pl-4 space-y-1">
                      {plan.indikatorKetercapaian.map((ind, i) => (
                        <li key={i}>{ind}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-800 align-top">Asesmen</td>
                  <td className="py-3 px-4 text-slate-700 align-top space-y-1.5">
                    <div>
                      <span className="font-semibold text-slate-900">Bentuk: </span>
                      {plan.bentukAsesmenDanBukti.bentukAsesmen.join(', ')}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Bukti: </span>
                      {plan.bentukAsesmenDanBukti.buktiKegiatan.join(', ')}
                    </div>
                  </td>
                </tr>
                <tr className="bg-emerald-50/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 align-top">Deskripsi RDM</td>
                  <td className="py-3 px-4 text-slate-900 align-top leading-relaxed">
                    {editableRdm}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SIAP SALIN KE RDM + PENYESUAIAN SISWA */}
      {activeTab === 'rdm' && (
        <div className="space-y-6">
          {/* Editor Deskripsi Utama */}
          <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Deskripsi Rapor Utama (Dapat Disunting Langsung)
                </h3>
                <p className="text-xs text-slate-500">
                  Otomatis tersinkronisasi dengan tabel RDM. Ideal 40–70 kata agar mudah dibaca
                  orang tua.
                </p>
              </div>
              <WordCountStatus text={editableRdm} />
            </div>

            <textarea
              rows={4}
              value={editableRdm}
              onChange={(e) => {
                setEditableRdm(e.target.value);
                onUpdatePrimaryRdm(e.target.value);
              }}
              className="w-full p-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleCopy(editableRdm, 'main-rdm-editor')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
              >
                {copiedId === 'main-rdm-editor' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Deskripsi Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Deskripsi Utama</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3 Variasi Tingkat Capaian */}
          {plan.variasiDeskripsiRdm && plan.variasiDeskripsiRdm.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Variasi Deskripsi Berdasarkan Tingkat Capaian Peserta Didik
              </h3>
              <div className="space-y-3">
                {plan.variasiDeskripsiRdm.map((variant, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg border border-slate-200 bg-white space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">{variant.level}</span>
                        {variant.label && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-slate-500">{variant.label}</span>
                          </>
                        )}
                      </div>
                      <WordCountStatus text={variant.description} />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{variant.description}</p>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(variant.description, `var-${idx}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                      >
                        {copiedId === `var-${idx}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditableRdm(variant.description);
                          onUpdatePrimaryRdm(variant.description);
                        }}
                        className="text-xs font-medium text-emerald-700 hover:underline"
                      >
                        Jadikan Deskripsi Utama
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generator Personal per Siswa */}
          <form
            onSubmit={handleCustomizeForStudent}
            className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4 no-print"
          >
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Sesuaikan Deskripsi untuk Siswa Tertentu
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Masukkan nama peserta didik dan catatan pengamatan khusus untuk menghasilkan
                deskripsi personal 40–70 kata.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="studentName"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Siswa (opsional)
                </label>
                <input
                  id="studentName"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Contoh: Ananda Ahmad Fauzi"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                />
              </div>

              <div>
                <label
                  htmlFor="achievementLevel"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tingkat Capaian
                </label>
                <select
                  id="achievementLevel"
                  value={achievementLevel}
                  onChange={(e) =>
                    setAchievementLevel(
                      e.target.value as 'Sangat Baik' | 'Sesuai Harapan' | 'Perlu Bimbingan',
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                >
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Sesuai Harapan">Sesuai Harapan</option>
                  <option value="Perlu Bimbingan">Perlu Bimbingan</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="teacherNote" className="block text-xs font-medium text-slate-700 mb-1">
                Catatan Pengamatan Guru (opsional)
              </label>
              <input
                id="teacherNote"
                type="text"
                value={teacherNote}
                onChange={(e) => setTeacherNote(e.target.value)}
                placeholder="Contoh: Antusias memimpin doa kelompok, namun perlu bimbingan saat presentasi."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>

            {customError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {customError}
              </p>
            )}

            <button
              type="submit"
              disabled={isCustomizing}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 rounded-lg transition-colors"
            >
              {isCustomizing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyesuaikan Deskripsi...</span>
                </>
              ) : (
                <span>Buat Deskripsi Personal Siswa</span>
              )}
            </button>

            {customResult && (
              <div className="p-4 bg-white border border-emerald-200 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-800">
                    Hasil Deskripsi Personal
                  </span>
                  <WordCountStatus text={customResult} />
                </div>
                <p className="text-sm text-slate-900 leading-relaxed">{customResult}</p>
                <button
                  type="button"
                  onClick={() => handleCopy(customResult, 'custom-student')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
                >
                  {copiedId === 'custom-student' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Deskripsi Siswa</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
