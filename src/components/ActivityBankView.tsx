import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Wand2 } from 'lucide-react';
import { COMPLETE_MI_PLANS } from '../data/completeMiPlans';
import { GeneratedRdmPlan, KBC_VALUES } from '../data/curriculumFramework';

interface ActivityBankViewProps {
  onSelectPlan: (plan: GeneratedRdmPlan) => void;
  onAutoGenerate: (grade: string) => void;
}

type PhaseFilter = 'semua' | 'fase-a' | 'fase-b' | 'fase-c';

export const ActivityBankView: React.FC<ActivityBankViewProps> = ({
  onSelectPlan,
  onAutoGenerate,
}) => {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('semua');
  const [kbcFilter, setKbcFilter] = useState<string>('semua');

  const filteredPlans = useMemo(() => {
    return COMPLETE_MI_PLANS.filter((plan) => {
      const grade = plan.input.grade;
      const matchesPhase =
        phaseFilter === 'semua' ||
        (phaseFilter === 'fase-a' && (grade === 'Kelas 1' || grade === 'Kelas 2')) ||
        (phaseFilter === 'fase-b' && (grade === 'Kelas 3' || grade === 'Kelas 4')) ||
        (phaseFilter === 'fase-c' && (grade === 'Kelas 5' || grade === 'Kelas 6'));

      const matchesKbc =
        kbcFilter === 'semua' || plan.kbcTerpilih.some((k) => k === kbcFilter);

      return matchesPhase && matchesKbc;
    });
  }, [phaseFilter, kbcFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-slate-900">
            Bank Kegiatan Kokurikuler Lengkap Tingkat MI (Kelas 1–6)
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Kumpulan rancangan kokurikuler siap pakai yang telah menyelaraskan 8 Dimensi Profil
            Lulusan (DPL), 5 Nilai Panca Cinta (KBC), tahapan pelaksanaan, rubrik observasi, dan
            deskripsi RDM 40–70 kata.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAutoGenerate('Kelas 4')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Wand2 className="w-4 h-4" />
          <span>Buat Kegiatan Baru Otomatis</span>
        </button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              ['semua', 'Semua Kelas (1–6)'],
              ['fase-a', 'Fase A (Kelas 1–2)'],
              ['fase-b', 'Fase B (Kelas 3–4)'],
              ['fase-c', 'Fase C (Kelas 5–6)'],
            ] as [PhaseFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPhaseFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                phaseFilter === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="kbcFilterSelect" className="text-xs font-medium text-slate-600 shrink-0">
            Filter Panca Cinta:
          </label>
          <select
            id="kbcFilterSelect"
            value={kbcFilter}
            onChange={(e) => setKbcFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          >
            <option value="semua">Semua Nilai Panca Cinta</option>
            {KBC_VALUES.map((k) => (
              <option key={k.id} value={k.name}>
                {k.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredPlans.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Tidak Ada Paket yang Cocok dengan Filter
          </h2>
          <p className="text-sm text-slate-600">
            Ubah filter fase kelas atau buat kegiatan baru secara otomatis sesuai kebutuhan Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setPhaseFilter('semua');
              setKbcFilter('semua');
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Tampilkan Semua Paket
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPlans.map((plan) => (
            <article
              key={plan.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-emerald-700">
                    {plan.input.grade}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{plan.input.semester}</span>
                  <span aria-hidden="true">·</span>
                  <span>{plan.dplTerpilih.length} DPL &amp; {plan.kbcTerpilih.length} Panca Cinta</span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">{plan.namaKegiatan}</h2>
                  <p className="text-xs text-slate-600 mt-1">{plan.temaKegiatan}</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div>
                    <span className="font-semibold text-slate-800">DPL: </span>
                    {plan.dplTerpilih.join(', ')}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Panca Cinta: </span>
                    {plan.kbcTerpilih.join(', ')}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {plan.deskripsiRdmUtama}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Buka Rancangan Lengkap</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAutoGenerate(plan.input.grade)}
                  className="text-xs font-medium text-slate-600 hover:text-emerald-700 transition-colors whitespace-nowrap"
                >
                  Buat Variasi Baru ({plan.input.grade})
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
