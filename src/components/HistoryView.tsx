import React from 'react';
import { Trash2, ArrowUpRight } from 'lucide-react';
import { GeneratedRdmPlan } from '../data/curriculumFramework';

interface HistoryViewProps {
  items: GeneratedRdmPlan[];
  onSelect: (plan: GeneratedRdmPlan) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  items,
  onSelect,
  onDelete,
  onCreateNew,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat Rancangan Kokurikuler</h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar rancangan dan deskripsi RDM yang pernah Anda susun di peramban ini.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Buat Rancangan Baru
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Belum Ada Riwayat Tersimpan</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Setiap rancangan kokurikuler yang berhasil Anda susun akan tersimpan otomatis di sini
            untuk dibuka kembali kapan saja.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onCreateNew}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              Mulai Susun Rancangan
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold text-slate-900">Nama Kegiatan</th>
                  <th className="py-3 px-4 font-semibold text-slate-900">Madrasah & Kelas</th>
                  <th className="py-3 px-4 font-semibold text-slate-900">DPL & KBC</th>
                  <th className="py-3 px-4 font-semibold text-slate-900 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <button
                        type="button"
                        onClick={() => onSelect(item)}
                        className="text-left font-semibold text-slate-900 hover:text-emerald-700 transition-colors"
                      >
                        {item.namaKegiatan}
                      </button>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {item.temaKegiatan}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-600">
                      <div className="font-medium text-slate-800">
                        {item.input.madrasahName || 'Madrasah Ibtidaiyah'}
                      </div>
                      <div className="mt-0.5 font-mono tabular-nums">
                        {item.input.grade} · {item.input.semester}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-600 max-w-xs">
                      <div className="truncate">DPL: {item.dplTerpilih.join(', ')}</div>
                      <div className="truncate mt-0.5">KBC: {item.kbcTerpilih.join(', ')}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                        >
                          <span>Buka</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          aria-label={`Hapus ${item.namaKegiatan}`}
                          className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
