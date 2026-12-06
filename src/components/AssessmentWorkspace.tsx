import { Check, Eye, FileText, Minus, Plus, RotateCcw, Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { OBSERVATIONS, SUBTESTS } from '../data/nstData';
import { ObservationId, StudentAssessment, SubtestId } from '../types/nst';
import { evaluateNstAssessment } from '../utils/nstScoring';
import { PsychogramChart } from './PsychogramChart';
import { ReadinessIndicator } from './StatusBadge';

interface AssessmentWorkspaceProps {
  draft: StudentAssessment;
  onChangeDraft: (updated: StudentAssessment) => void;
  onSaveDraft: () => void;
  onOpenReport: () => void;
  onOpenVisualTest: () => void;
  isSavedSuccess: boolean;
}

const OBSERVATION_LABELS: Record<number, string> = {
  1: 'Perlu Bimbingan',
  2: 'Mulai Berkembang',
  3: 'Cukup Matang',
  4: 'Sangat Matang',
};

export function AssessmentWorkspace({
  draft,
  onChangeDraft,
  onSaveDraft,
  onOpenReport,
  onOpenVisualTest,
  isSavedSuccess,
}: AssessmentWorkspaceProps) {
  const [inputMode, setInputMode] = useState<'direct' | 'checklist'>('direct');
  const [expandedGuideId, setExpandedGuideId] = useState<SubtestId | null>(null);

  const evaluation = useMemo(() => evaluateNstAssessment(draft), [draft]);

  const updateField = <K extends keyof StudentAssessment>(key: K, value: StudentAssessment[K]) => {
    onChangeDraft({ ...draft, [key]: value });
  };

  const updateSubtestScore = (id: SubtestId, rawValue: number) => {
    const clamped = Math.max(0, Math.min(8, rawValue));
    const checklist = Array.from({ length: 8 }, (_, idx) => idx < clamped);
    onChangeDraft({
      ...draft,
      scores: { ...draft.scores, [id]: clamped },
      itemChecklists: { ...(draft.itemChecklists || {}), [id]: checklist },
    });
  };

  const toggleChecklistItem = (id: SubtestId, itemIndex: number) => {
    const currentScore = draft.scores[id] ?? 0;
    const currentArr =
      draft.itemChecklists?.[id] ?? Array.from({ length: 8 }, (_, idx) => idx < currentScore);
    const nextArr = [...currentArr];
    nextArr[itemIndex] = !nextArr[itemIndex];
    const nextScore = nextArr.filter(Boolean).length;

    onChangeDraft({
      ...draft,
      scores: { ...draft.scores, [id]: nextScore },
      itemChecklists: { ...(draft.itemChecklists || {}), [id]: nextArr },
    });
  };

  const updateObservation = (id: ObservationId, level: number) => {
    onChangeDraft({
      ...draft,
      observations: { ...draft.observations, [id]: level },
    });
  };

  const resetAllScores = () => {
    const zeroScores = SUBTESTS.reduce(
      (acc, s) => ({ ...acc, [s.id]: 0 }),
      {} as Record<SubtestId, number>
    );
    onChangeDraft({ ...draft, scores: zeroScores, itemChecklists: {} });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Column: Forms & Scoring */}
      <div className="xl:col-span-8 space-y-6">
        {/* 1. Identitas & Kalkulator Usia Kronologis */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                01. Identitas Anak & Kalkulator Usia Kronologis
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ambang batas kelayakan NST disesuaikan otomatis berdasarkan usia kronologis saat tes.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Usia Kronologis</div>
              <div className="text-sm font-mono font-semibold text-teal-700 tabular-nums">
                {evaluation.age.formatted}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Lengkap Anak
              </label>
              <input
                type="text"
                value={draft.studentName}
                onChange={(e) => updateField('studentName', e.target.value)}
                placeholder="Contoh: Alya Kirana Putri"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Jenis Kelamin
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => updateField('gender', 'L')}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                    draft.gender === 'L' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Laki-laki
                </button>
                <button
                  type="button"
                  onClick={() => updateField('gender', 'P')}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                    draft.gender === 'P' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Perempuan
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Orang Tua / Wali
              </label>
              <input
                type="text"
                value={draft.parentName}
                onChange={(e) => updateField('parentName', e.target.value)}
                placeholder="Nama orang tua"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tanggal Lahir
              </label>
              <input
                type="date"
                value={draft.birthDate}
                onChange={(e) => updateField('birthDate', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tanggal Pelaksanaan Tes
              </label>
              <input
                type="date"
                value={draft.testDate}
                onChange={(e) => updateField('testDate', e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Kelompok Norma Usia
              </label>
              <div className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium">
                {evaluation.normRule.label} (Siap ≥ {evaluation.normRule.readyMin})
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Asal TK / PAUD
              </label>
              <input
                type="text"
                value={draft.schoolOrigin}
                onChange={(e) => updateField('schoolOrigin', e.target.value)}
                placeholder="Nama TK / PAUD"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Sekolah Dasar Tujuan
              </label>
              <input
                type="text"
                value={draft.targetSchool}
                onChange={(e) => updateField('targetSchool', e.target.value)}
                placeholder="Nama SD tujuan pendaftaran"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>
        </section>

        {/* 2. Input Skor 10 Subtes NST */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                02. Penilaian 10 Subtes NST (Skala 0–8 per Subtes)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih mode skor langsung atau centang butir soal 1–8 untuk koreksi lembar jawaban.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setInputMode('direct')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === 'direct' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Skor Langsung
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('checklist')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === 'checklist' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Checklist Butir 1–8
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenVisualTest}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                Tes Visual Anak
              </button>
              <button
                type="button"
                onClick={resetAllScores}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="Reset semua skor ke 0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {SUBTESTS.map((sub) => {
              const score = draft.scores[sub.id] ?? 0;
              const checklist =
                draft.itemChecklists?.[sub.id] ?? Array.from({ length: 8 }, (_, idx) => idx < score);
              const isExpanded = expandedGuideId === sub.id;

              return (
                <div key={sub.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {String(sub.number).padStart(2, '0')}
                        </span>
                        <span>{sub.name}</span>
                        <span className="text-xs text-slate-400 font-normal">· {sub.cluster}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedGuideId(isExpanded ? null : sub.id)}
                        className="text-xs text-teal-700 hover:underline mt-0.5"
                      >
                        {isExpanded ? 'Tutup panduan skor' : 'Lihat panduan penilaian'}
                      </button>
                    </div>

                    {inputMode === 'direct' ? (
                      <div className="flex items-center gap-3 shrink-0">
                        <input
                          type="range"
                          min={0}
                          max={8}
                          step={1}
                          value={score}
                          onChange={(e) => updateSubtestScore(sub.id, Number(e.target.value))}
                          aria-label={`Skor ${sub.name}`}
                          className="w-28 sm:w-36 accent-teal-700 cursor-pointer"
                        />
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            onClick={() => updateSubtestScore(sub.id, score - 1)}
                            className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                            disabled={score <= 0}
                            aria-label={`Kurangi skor ${sub.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center font-mono text-sm font-semibold text-slate-900 tabular-nums">
                            {score}/8
                          </span>
                          <button
                            type="button"
                            onClick={() => updateSubtestScore(sub.id, score + 1)}
                            className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                            disabled={score >= 8}
                            aria-label={`Tambah skor ${sub.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <div className="flex items-center gap-1">
                          {checklist.map((checked, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleChecklistItem(sub.id, idx)}
                              className={`w-7 h-7 rounded-md text-xs font-mono font-medium transition-colors border ${
                                checked
                                  ? 'bg-teal-700 text-white border-teal-700'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                              }`}
                              title={`Butir soal ${idx + 1}`}
                            >
                              {idx + 1}
                            </button>
                          ))}
                        </div>
                        <span className="w-10 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {score}/8
                        </span>
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 space-y-1">
                      <p>
                        <span className="font-semibold text-slate-800">Tujuan:</span> {sub.description}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">Panduan Skor:</span> {sub.scoringGuide}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Observasi Kematangan Sosial-Emosional & Catatan */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">
              03. Observasi Perilaku & Kematangan Non-Kognitif
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Melengkapi skor NST dengan evaluasi kesiapan emosi, kemandirian, dan sikap kerja anak.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {OBSERVATIONS.map((obs) => {
              const currentLevel = draft.observations[obs.id] ?? 3;
              return (
                <div
                  key={obs.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{obs.label}</div>
                    <div className="text-xs text-slate-500">{obs.description}</div>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                    {[1, 2, 3, 4].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => updateObservation(obs.id, lvl)}
                        title={OBSERVATION_LABELS[lvl]}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          currentLevel === lvl
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lvl} · {OBSERVATION_LABELS[lvl].split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Catatan Klinis & Observasi Tambahan Penguji
            </label>
            <textarea
              rows={3}
              value={draft.examinerNotes}
              onChange={(e) => updateField('examinerNotes', e.target.value)}
              placeholder="Tuliskan temuan sikap kerja, cara memegang pensil, kefasihan bicara, atau dinamika emosi selama tes..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </section>
      </div>

      {/* Right Column: Live NST Evaluation Summary */}
      <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-slate-500">Hasil Evaluasi Real-Time</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
                  {evaluation.totalScore}
                </span>
                <span className="text-sm font-mono text-slate-400 tabular-nums">/ 80</span>
                <span className="text-sm font-semibold font-mono text-teal-700 tabular-nums">
                  ({evaluation.percentage}%)
                </span>
              </div>
            </div>
            <ReadinessIndicator category={evaluation.category} label={evaluation.categoryLabel} size="md" />
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{evaluation.categorySummary}</p>

          {/* Norm Reference Box */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Norma Usia ({evaluation.normRule.label})</span>
              <span className="font-mono font-medium text-slate-800 tabular-nums">
                {evaluation.age.formatted}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Batas Siap / Matang</span>
              <span className="font-mono font-medium text-teal-700 tabular-nums">
                ≥ {evaluation.normRule.readyMin} poin
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Batas Dipertimbangkan</span>
              <span className="font-mono font-medium text-amber-700 tabular-nums">
                {evaluation.normRule.considerMin} – {evaluation.normRule.readyMin - 1} poin
              </span>
            </div>
          </div>

          {/* Cluster Breakdown */}
          <div className="space-y-2.5 pt-1">
            <div className="text-xs font-semibold text-slate-800">Profil 4 Domain Kematangan</div>
            {evaluation.clusterScores.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">{c.name}</span>
                  <span className="font-mono text-slate-800 tabular-nums">
                    {c.score}/{c.maxScore} ({c.percentage}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      c.percentage >= 75
                        ? 'bg-teal-600'
                        : c.percentage >= 55
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${c.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Mini Psychogram */}
          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-800 mb-2">Mini Psikogram</div>
            <PsychogramChart scores={draft.scores} compact />
          </div>

          <div className="flex flex-col sm:flex-row xl:flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={onSaveDraft}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              {isSavedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSavedSuccess ? 'Tersimpan di Riwayat' : 'Simpan Hasil Asesmen'}
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              Lihat & Cetak Laporan Psikogram
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
