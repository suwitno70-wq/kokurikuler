import React from 'react';
import { DPL_DIMENSIONS, KBC_VALUES } from '../data/curriculumFramework';

interface FrameworkGuideViewProps {
  onStartWithFocus?: () => void;
}

export const FrameworkGuideView: React.FC<FrameworkGuideViewProps> = ({ onStartWithFocus }) => {
  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-slate-900">
            Landasan Dimensi Profil Lulusan (DPL) dan Kurikulum Berbasis Cinta (KBC)
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Panduan acuan penyusunan kegiatan kokurikuler Madrasah Ibtidaiyah kelas 1–6. Pilih 2–4
            DPL dan 1–3 nilai Panca Cinta yang benar-benar tercermin dalam aktivitas nyata peserta
            didik.
          </p>
        </div>
        {onStartWithFocus && (
          <button
            type="button"
            onClick={onStartWithFocus}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Kembali ke Generator
          </button>
        )}
      </div>

      {/* Bagian A: 8 DPL */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            01. Delapan Dimensi Profil Lulusan (DPL) Tingkat MI
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Setiap dimensi dilengkapi contoh perilaku konkret yang dapat diamati guru pada siswa
            kelas 1–6.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DPL_DIMENSIONS.map((dpl) => (
            <article
              key={dpl.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <div className="text-xs font-mono text-emerald-700 font-medium tabular-nums">
                DPL 0{dpl.number}
              </div>
              <h3 className="text-base font-semibold text-slate-900">{dpl.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{dpl.description}</p>
              <div className="pt-2 border-t border-slate-100">
                <span className="block text-xs font-medium text-slate-800 mb-1.5">
                  Contoh perilaku tingkat MI:
                </span>
                <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                  {dpl.examplesMI.map((example, idx) => (
                    <li key={idx}>{example}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bagian B: 5 Panca Cinta KBC */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            02. Lima Nilai Panca Cinta — Kurikulum Berbasis Cinta (KBC)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Integrasikan 1–3 nilai Panca Cinta secara alami agar kegiatan menumbuhkan kasih sayang,
            akhlak mulia, dan kepedulian nyata.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KBC_VALUES.map((kbc) => (
            <article
              key={kbc.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
            >
              <div className="text-xs font-mono text-emerald-700 font-medium tabular-nums">
                Panca Cinta 0{kbc.number}
              </div>
              <h3 className="text-base font-semibold text-slate-900">{kbc.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{kbc.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Bagian C: Kaidah Deskripsi RDM */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          03. Ketentuan Penulisan Deskripsi Hasil Kokurikuler RDM
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-600">
          <p>1. Menggunakan kalimat positif, objektif, dan mendidik.</p>
          <p>2. Menunjukkan kemampuan atau perkembangan nyata peserta didik.</p>
          <p>3. Menggambarkan ketercapaian DPL yang dipilih secara konkret.</p>
          <p>4. Memuat nilai Panca Cinta yang tercermin dalam perilaku siswa.</p>
          <p>5. Menyebutkan aspek yang perlu dikembangkan apabila relevan.</p>
          <p>6. Panjang deskripsi berkisar 40–70 kata agar ideal di kolom RDM.</p>
          <p>7. Menghindari kalimat umum yang tidak menggambarkan perilaku nyata.</p>
          <p>8. Menggunakan bahasa Indonesia yang mudah dipahami orang tua.</p>
        </div>
      </section>
    </div>
  );
};
