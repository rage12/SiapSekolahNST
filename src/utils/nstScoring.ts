import { AGE_NORM_RULES, OBSERVATIONS, SUBTESTS } from '../data/nstData';
import {
  AgeNormRule,
  ChronologicalAge,
  NstEvaluationResult,
  ReadinessCategory,
  StudentAssessment,
} from '../types/nst';

export function calculateChronologicalAge(birthDateStr: string, testDateStr: string): ChronologicalAge {
  const birth = new Date(birthDateStr);
  const test = new Date(testDateStr);

  if (Number.isNaN(birth.getTime()) || Number.isNaN(test.getTime()) || test < birth) {
    return {
      years: 6,
      months: 0,
      days: 0,
      totalMonths: 72,
      formatted: '6 thn 0 bln 0 hr',
      normBandLabel: '6;0 – 6;5 tahun',
      isBelowMinimumAge: false,
    };
  }

  let years = test.getFullYear() - birth.getFullYear();
  let months = test.getMonth() - birth.getMonth();
  let days = test.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(test.getFullYear(), test.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalMonths = years * 12 + months;
  const normRule = findNormRule(totalMonths);

  return {
    years,
    months,
    days,
    totalMonths,
    formatted: `${years} thn ${months} bln ${days} hr`,
    normBandLabel: normRule.label,
    isBelowMinimumAge: totalMonths < 66,
  };
}

export function findNormRule(totalMonths: number): AgeNormRule {
  return (
    AGE_NORM_RULES.find((r) => totalMonths >= r.minMonths && totalMonths < r.maxMonths) ||
    AGE_NORM_RULES[AGE_NORM_RULES.length - 1]
  );
}

export function evaluateNstAssessment(assessment: StudentAssessment): NstEvaluationResult {
  const age = calculateChronologicalAge(assessment.birthDate, assessment.testDate);
  const normRule = findNormRule(age.totalMonths);

  const totalScore = SUBTESTS.reduce((acc, sub) => acc + (assessment.scores[sub.id] ?? 0), 0);
  const maxTotalScore = SUBTESTS.reduce((acc, sub) => acc + sub.maxScore, 0); // 80
  const percentage = Math.round((totalScore / maxTotalScore) * 100);

  let category: ReadinessCategory = 'BELUM_SIAP';
  let categoryLabel = 'Belum Siap Masuk SD';
  let categorySummary =
    'Kematangan fungsi kognitif, persepsi, dan motorik masih memerlukan stimulasi intensif atau penundaan sementara sebelum memasuki jenjang Sekolah Dasar.';

  if (totalScore >= normRule.readyMin) {
    category = 'SIAP';
    categoryLabel = 'Siap / Matang Masuk SD';
    categorySummary = age.isBelowMinimumAge
      ? 'Skor kemampuan memenuhi ambang kematangan, namun usia kronologis masih di bawah 5 tahun 6 bulan sehingga kesiapan sosial-emosional tetap perlu dipantau.'
      : 'Perkembangan fungsi persepsi, motorik halus, kognitif, dan konsentrasi telah mencapai ambang kematangan untuk mengikuti tuntutan belajar kelas 1 SD.';
  } else if (totalScore >= normRule.considerMin) {
    category = 'DIPERTIMBANGKAN';
    categoryLabel = 'Dipertimbangkan (Perlu Stimulasi)';
    categorySummary =
      'Anak berada pada taraf cukup matang dengan beberapa aspek yang masih berkembang. Dapat dipertimbangkan masuk SD dengan program pendampingan/stimulasi terarah selama 3–6 bulan.';
  }

  const obsValues = OBSERVATIONS.map((o) => assessment.observations[o.id] ?? 3);
  const observationAverage = Number(
    (obsValues.reduce((sum, v) => sum + v, 0) / obsValues.length).toFixed(1)
  );

  const clusterNames = [
    'Persepsi Visual',
    'Motorik & Integrasi',
    'Kognitif & Penalaran',
    'Konsentrasi',
  ] as const;

  const clusterScores = clusterNames.map((clusterName) => {
    const items = SUBTESTS.filter((s) => s.cluster === clusterName);
    const score = items.reduce((sum, s) => sum + (assessment.scores[s.id] ?? 0), 0);
    const maxScore = items.reduce((sum, s) => sum + s.maxScore, 0);
    return {
      name: clusterName,
      score,
      maxScore,
      percentage: Math.round((score / maxScore) * 100),
    };
  });

  const sortedByScore = [...SUBTESTS].sort(
    (a, b) => (assessment.scores[b.id] ?? 0) - (assessment.scores[a.id] ?? 0)
  );
  const strongestSubtests = sortedByScore.slice(0, 3);
  const weakestSubtests = [...sortedByScore].reverse().slice(0, 3);

  const recommendationsForParents: string[] = [];
  const recommendationsForSchool: string[] = [];

  if (category === 'SIAP') {
    recommendationsForParents.push(
      'Pertahankan rutinitas membaca cerita bersama dan kebiasaan kemandirian persiapan alat sekolah di rumah.'
    );
    recommendationsForSchool.push(
      'Anak dapat ditempatkan di kelas reguler dengan variasi pengayaan proyek agar potensinya tetap tertantang.'
    );
  } else if (category === 'DIPERTIMBANGKAN') {
    recommendationsForParents.push(
      'Berikan latihan harian terstruktur selama 15–20 menit pada aspek yang nilainya masih di bawah standar (skor < 6).'
    );
    recommendationsForSchool.push(
      'Disarankan posisi duduk dekat guru pada masa transisi semester awal dan pemberian instruksi bertahap satu per satu.'
    );
  } else {
    recommendationsForParents.push(
      'Pertimbangkan memberi waktu pematangan tambahan di TK B / program persiapan pra-SD sambil menstimulasi aspek dasar melalui permainan konkret.'
    );
    recommendationsForSchool.push(
      'Jika tetap mendaftar, diperlukan evaluasi lanjutan oleh psikolog sekolah serta rencana pendampingan belajar individual.'
    );
  }

  weakestSubtests.forEach((sub) => {
    if ((assessment.scores[sub.id] ?? 0) < 6) {
      recommendationsForParents.push(`${sub.name}: ${sub.stimulationTips}`);
    }
  });

  if (observationAverage < 2.8) {
    recommendationsForParents.push(
      'Latih kemandirian dan toleransi frustrasi secara bertahap dengan memberi pujian atas usaha anak, bukan hanya hasil akhir.'
    );
    recommendationsForSchool.push(
      'Berikan transisi adaptasi sosial yang ramah di minggu-minggu awal agar anak merasa aman secara emosional.'
    );
  }

  return {
    age,
    normRule,
    totalScore,
    maxTotalScore,
    percentage,
    category,
    categoryLabel,
    categorySummary,
    observationAverage,
    clusterScores,
    strongestSubtests,
    weakestSubtests,
    recommendationsForParents,
    recommendationsForSchool,
  };
}

export function formatDateId(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function exportAssessmentsToCsv(assessments: StudentAssessment[]): void {
  const headers = [
    'Nama Anak',
    'Jenis Kelamin',
    'Tanggal Lahir',
    'Tanggal Tes',
    'Usia Kronologis',
    'Asal TK/PAUD',
    'SD Tujuan',
    ...SUBTESTS.map((s) => `${s.number}. ${s.shortName}`),
    'Total Skor (/80)',
    'Persentase (%)',
    'Kategori Kelayakan',
  ];

  const rows = assessments.map((item) => {
    const evalRes = evaluateNstAssessment(item);
    return [
      item.studentName,
      item.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      item.birthDate,
      item.testDate,
      evalRes.age.formatted,
      item.schoolOrigin,
      item.targetSchool,
      ...SUBTESTS.map((s) => String(item.scores[s.id] ?? 0)),
      String(evalRes.totalScore),
      String(evalRes.percentage),
      evalRes.categoryLabel,
    ];
  });

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rekap-nst-kesiapan-sekolah-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
