import { Download, FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ReadinessCategory, StudentAssessment } from '../types/nst';
import { evaluateNstAssessment, exportAssessmentsToCsv, formatDateId } from '../utils/nstScoring';
import { DashboardOverview } from './DashboardOverview';
import { ReadinessIndicator } from './StatusBadge';

interface DashboardViewProps {
  assessments: StudentAssessment[];
  onCreateNew: () => void;
  onEditAssessment: (id: string) => void;
  onViewReport: (id: string) => void;
  onDeleteAssessment: (id: string) => void;
  onRestoreSamples: () => void;
}

export function DashboardView({
  assessments,
  onCreateNew,
  onEditAssessment,
  onViewReport,
  onDeleteAssessment,
  onRestoreSamples,
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ReadinessCategory>('ALL');

  const evaluatedList = useMemo(
    () =>
      assessments.map((item) => ({
        assessment: item,
        evaluation: evaluateNstAssessment(item),
      })),
    [assessments]
  );

  const stats = useMemo(() => {
    const total = evaluatedList.length;
    const ready = evaluatedList.filter((e) => e.evaluation.category === 'SIAP').length;
    const consider = evaluatedList.filter((e) => e.evaluation.category === 'DIPERTIMBANGKAN').length;
    const notReady = evaluatedList.filter((e) => e.evaluation.category === 'BELUM_SIAP').length;
    return { total, ready, consider, notReady };
  }, [evaluatedList]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedList.filter(({ assessment, evaluation }) => {
      const matchesCat = categoryFilter === 'ALL' || evaluation.category === categoryFilter;
      const matchesQuery =
        !q ||
        assessment.studentName.toLowerCase().includes(q) ||
        assessment.schoolOrigin.toLowerCase().includes(q) ||
        assessment.targetSchool.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [evaluatedList, searchQuery, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Anak Diuji</div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {stats.total}
          </div>
          <div className="mt-1 text-xs text-slate-500">Rekam asesmen tersimpan</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Siap / Matang Masuk SD</div>
          <div className="mt-2 text-2xl font-semibold text-teal-700 font-mono tabular-nums">
            {stats.ready}
          </div>
          <div className="mt-1 text-xs text-slate-500">Memenuhi batas norma usia</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Dipertimbangkan (Stimulasi)</div>
          <div className="mt-2 text-2xl font-semibold text-amber-700 font-mono tabular-nums">
            {stats.consider}
          </div>
          <div className="mt-1 text-xs text-slate-500">Butuh pendampingan terarah</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Belum Siap</div>
          <div className="mt-2 text-2xl font-semibold text-rose-700 font-mono tabular-nums">
            {stats.notReady}
          </div>
          <div className="mt-1 text-xs text-slate-500">Disarankan pematangan pra-SD</div>
        </div>
      </div>

      {/* Recharts Overview: Subtest Averages & Readiness Score Distribution */}
      <DashboardOverview assessments={assessments} />

      {/* Main Table Panel */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama anak atau sekolah..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {(
                [
                  { id: 'ALL', label: 'Semua' },
                  { id: 'SIAP', label: 'Siap SD' },
                  { id: 'DIPERTIMBANGKAN', label: 'Dipertimbangkan' },
                  { id: 'BELUM_SIAP', label: 'Belum Siap' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {assessments.length > 0 && (
              <button
                type="button"
                onClick={() => exportAssessmentsToCsv(assessments)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor CSV
              </button>
            )}
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Asesmen Baru
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              {assessments.length === 0
                ? 'Belum ada data hasil tes NST tersimpan.'
                : 'Tidak ada data siswa yang sesuai dengan filter pencarian.'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Mulai asesmen baru untuk menghitung kelayakan masuk sekolah dasar anak atau muat ulang data contoh untuk mencoba fitur laporan psikogram.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCreateNew}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
              >
                Mulai Asesmen Baru
              </button>
              {assessments.length === 0 && (
                <button
                  type="button"
                  onClick={onRestoreSamples}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Muat 3 Data Contoh
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Nama Anak</th>
                  <th className="py-3 px-4">Usia Kronologis</th>
                  <th className="py-3 px-4">Asal TK / Tujuan SD</th>
                  <th className="py-3 px-4">Tanggal Tes</th>
                  <th className="py-3 px-4 text-right">Skor NST</th>
                  <th className="py-3 px-4">Kelayakan</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map(({ assessment, evaluation }) => (
                  <tr
                    key={assessment.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{assessment.studentName}</div>
                      <div className="text-xs text-slate-500">
                        {assessment.gender === 'L' ? 'Laki-laki' : 'Perempuan'} · Wali: {assessment.parentName || '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {evaluation.age.formatted}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs text-slate-800">{assessment.schoolOrigin || '-'}</div>
                      <div className="text-xs text-slate-500">Tujuan: {assessment.targetSchool || '-'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {formatDateId(assessment.testDate)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-slate-900">{evaluation.totalScore}</span>
                      <span className="text-slate-400"> / 80</span>
                      <span className="ml-1.5 text-xs text-slate-500">({evaluation.percentage}%)</span>
                    </td>
                    <td className="py-3 px-4">
                      <ReadinessIndicator category={evaluation.category} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewReport(assessment.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-md transition-colors whitespace-nowrap"
                          title="Lihat Laporan Psikogram"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Laporan
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditAssessment(assessment.id)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                          title="Edit Data & Skor"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAssessment(assessment.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                          title="Hapus Data"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
