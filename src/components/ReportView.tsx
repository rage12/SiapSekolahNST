import { ArrowLeft, Building2, Download, Printer } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { OBSERVATIONS, SUBTESTS } from '../data/nstData';
import { InstitutionProfile, StudentAssessment } from '../types/nst';
import { evaluateNstAssessment, formatDateId } from '../utils/nstScoring';
import { exportReportElementToPdf, exportReportToPdf } from '../utils/pdfReport';
import { PsychogramChart } from './PsychogramChart';
import { ReadinessIndicator } from './StatusBadge';

interface ReportViewProps {
  assessment: StudentAssessment;
  institution: InstitutionProfile;
  onUpdateInstitution: (profile: InstitutionProfile) => void;
  onBackToEdit: () => void;
}

const OBS_TEXT: Record<number, string> = {
  1: 'Perlu Bimbingan Intensif',
  2: 'Mulai Berkembang',
  3: 'Cukup Matang',
  4: 'Sangat Matang',
};

export function ReportView({
  assessment,
  institution,
  onUpdateInstitution,
  onBackToEdit,
}: ReportViewProps) {
  const [showKopSettings, setShowKopSettings] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const reportRef = useRef<HTMLElement | null>(null);
  const evaluation = useMemo(() => evaluateNstAssessment(assessment), [assessment]);

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      if (reportRef.current) {
        await exportReportElementToPdf(reportRef.current, assessment.studentName);
      } else {
        exportReportToPdf(assessment, institution);
      }
    } catch {
      exportReportToPdf(assessment, institution);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const getSubtestQualification = (score: number) => {
    if (score >= 7) return { label: 'Sangat Baik', color: 'text-teal-700' };
    if (score >= 6) return { label: 'Matang (Memenuhi)', color: 'text-teal-700' };
    if (score === 5) return { label: 'Cukup (Perlu Latihan)', color: 'text-amber-700' };
    return { label: 'Perlu Stimulasi', color: 'text-rose-700' };
  };

  return (
    <div className="space-y-5">
      {/* Action Toolbar (Hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToEdit}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ubah Skor / Data
          </button>
          <button
            type="button"
            onClick={() => setShowKopSettings((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Building2 className="w-3.5 h-3.5" />
            {showKopSettings ? 'Tutup Pengaturan Kop' : 'Atur Kop Lembaga & Psikolog'}
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            {isExportingPdf ? 'Memproses PDF...' : 'Cetak PDF'}
          </button>
        </div>
      </div>

      {/* Optional Institution Kop Settings */}
      {showKopSettings && (
        <div className="no-print bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Lembaga / Sekolah</label>
            <input
              type="text"
              value={institution.institutionName}
              onChange={(e) =>
                onUpdateInstitution({ ...institution, institutionName: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Alamat Lembaga</label>
            <input
              type="text"
              value={institution.address}
              onChange={(e) => onUpdateInstitution({ ...institution, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Pemeriksa / Psikolog</label>
            <input
              type="text"
              value={institution.examinerName}
              onChange={(e) =>
                onUpdateInstitution({ ...institution, examinerName: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan Pemeriksa</label>
            <input
              type="text"
              value={institution.examinerTitle}
              onChange={(e) =>
                onUpdateInstitution({ ...institution, examinerTitle: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">No. Izin / SIPP</label>
            <input
              type="text"
              value={institution.licenseNumber}
              onChange={(e) =>
                onUpdateInstitution({ ...institution, licenseNumber: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Printable Report Sheet */}
      <article
        ref={reportRef}
        className="print-only-container bg-white border border-slate-200 rounded-xl p-8 md:p-10 max-w-4xl mx-auto space-y-7"
      >
        {/* Kop Surat */}
        <header className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-teal-700">
              LAPORAN PEMERIKSAAN PSIKOLOGI KESIAPAN SEKOLAH (NST)
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{institution.institutionName}</h1>
            <p className="text-xs text-slate-600 mt-0.5">{institution.address}</p>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Tanggal Cetak: {formatDateId(new Date().toISOString().slice(0, 10))}
          </div>
        </header>

        {/* Identitas Peserta */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm border-b border-slate-200 pb-5">
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Nama Lengkap Anak</span>
            <span className="font-semibold text-slate-900">{assessment.studentName || '-'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Tanggal Pemeriksaan</span>
            <span className="font-medium text-slate-900">{formatDateId(assessment.testDate)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Jenis Kelamin</span>
            <span className="font-medium text-slate-900">
              {assessment.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Usia Kronologis</span>
            <span className="font-mono font-semibold text-teal-700 tabular-nums">
              {evaluation.age.formatted}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Tanggal Lahir</span>
            <span className="font-medium text-slate-900">{formatDateId(assessment.birthDate)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Asal TK / PAUD</span>
            <span className="font-medium text-slate-900">{assessment.schoolOrigin || '-'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Orang Tua / Wali</span>
            <span className="font-medium text-slate-900">{assessment.parentName || '-'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Sekolah Dasar Tujuan</span>
            <span className="font-medium text-slate-900">{assessment.targetSchool || '-'}</span>
          </div>
        </section>

        {/* Kesimpulan Kelayakan */}
        <section className="print-break-inside-avoid bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-slate-500">
                Keputusan Kelayakan Masuk Sekolah Dasar (Norma {evaluation.normRule.label})
              </div>
              <div className="mt-1">
                <ReadinessIndicator
                  category={evaluation.category}
                  label={evaluation.categoryLabel}
                  size="md"
                />
              </div>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-500">Skor Total NST</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {evaluation.totalScore}{' '}
                <span className="text-sm font-normal text-slate-500">/ 80 ({evaluation.percentage}%)</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{evaluation.categorySummary}</p>
        </section>

        {/* Grafik Psikogram */}
        <section className="print-break-inside-avoid space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Profil Psikogram 10 Aspek Kematangan Belajar (NST)
          </h2>
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <PsychogramChart scores={assessment.scores} />
          </div>
        </section>

        {/* Tabel Rincian 10 Subtes */}
        <section className="print-break-inside-avoid space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Rincian Skor & Interpretasi Subtes</h2>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3">No</th>
                  <th className="py-2.5 px-3">Aspek / Subtes</th>
                  <th className="py-2.5 px-3">Domain</th>
                  <th className="py-2.5 px-3 text-right">Skor</th>
                  <th className="py-2.5 px-3">Kualifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SUBTESTS.map((sub) => {
                  const score = assessment.scores[sub.id] ?? 0;
                  const qual = getSubtestQualification(score);
                  return (
                    <tr key={sub.id}>
                      <td className="py-2 px-3 font-mono text-slate-500 tabular-nums">{sub.number}</td>
                      <td className="py-2 px-3 font-medium text-slate-900">{sub.name}</td>
                      <td className="py-2 px-3 text-slate-600">{sub.cluster}</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {score} / 8
                      </td>
                      <td className={`py-2 px-3 font-medium ${qual.color}`}>{qual.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Observasi Non-Kognitif & Catatan */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Profil Kematangan Sosial-Emosional (Rata-rata: {evaluation.observationAverage}/4)
            </h2>
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
              {OBSERVATIONS.map((obs) => {
                const lvl = assessment.observations[obs.id] ?? 3;
                return (
                  <div key={obs.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-700">{obs.label}</span>
                    <span className="font-medium text-slate-900 whitespace-nowrap">
                      {lvl}/4 · {OBS_TEXT[lvl]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Catatan Klinis Penguji</h2>
            <div className="border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed min-h-[140px]">
              {assessment.examinerNotes || 'Tidak ada catatan tambahan khusus selama sesi pemeriksaan.'}
            </div>
          </div>
        </section>

        {/* Rekomendasi */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-5">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Rekomendasi untuk Orang Tua</h3>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
              {evaluation.recommendationsForParents.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Rekomendasi untuk Pihak Sekolah</h3>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
              {evaluation.recommendationsForSchool.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Tanda Tangan */}
        <footer className="print-break-inside-avoid pt-6 flex justify-end">
          <div className="text-center text-xs space-y-14 min-w-[220px]">
            <div>
              <div className="text-slate-600">Pemeriksa / Penanggung Jawab,</div>
            </div>
            <div>
              <div className="font-semibold text-slate-900 underline underline-offset-4">
                {institution.examinerName}
              </div>
              <div className="text-slate-600 mt-0.5">{institution.examinerTitle}</div>
              <div className="text-slate-500 font-mono mt-0.5">{institution.licenseNumber}</div>
            </div>
          </div>
        </footer>
      </article>
    </div>
  );
}
