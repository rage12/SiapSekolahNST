import { AGE_NORM_RULES, SUBTESTS } from '../data/nstData';

export function NormsGuideView() {
  return (
    <div className="space-y-6 max-w-5xl">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Tabel Norma Usia Kelayakan NST (Nijmeegse Schoolbekwaamheids Test)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Skor total maksimal NST adalah 80 poin (10 subtes × 8 butir soal). Interpretasi kelayakan masuk Sekolah Dasar dihitung berdasarkan kelompok usia kronologis anak pada hari pemeriksaan.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                <th className="py-3 px-4">Kelompok Usia Kronologis</th>
                <th className="py-3 px-4 text-right">Siap / Matang SD</th>
                <th className="py-3 px-4 text-right">Dipertimbangkan (Stimulasi)</th>
                <th className="py-3 px-4 text-right">Belum Siap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
              {AGE_NORM_RULES.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-sans text-sm font-medium text-slate-900">
                    {rule.label}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-teal-700">
                    ≥ {rule.readyMin} poin
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-amber-700">
                    {rule.considerMin} – {rule.readyMin - 1} poin
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-rose-700">
                    &lt; {rule.considerMin} poin
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Deskripsi 10 Subtes & Panduan Stimulasi
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Setiap subtes memiliki skor target kematangan minimal 6 dari 8 poin untuk menandakan fungsi belajar anak telah siap menghadapi kurikulum Kelas 1 SD.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {SUBTESTS.map((sub) => (
            <div key={sub.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {String(sub.number).padStart(2, '0')}. {sub.name}
                </h3>
                <span className="text-xs text-slate-500">
                  Domain: {sub.cluster} · Target Matang: ≥ {sub.normTarget}/8
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{sub.description}</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-teal-800">Rekomendasi Stimulasi:</span> {sub.stimulationTips}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
