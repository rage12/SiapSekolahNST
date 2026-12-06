export type SubtestId =
  | 'pengamatan_bentuk'
  | 'motorik_halus'
  | 'besar_jumlah'
  | 'pengamatan_tajam'
  | 'berpikir_kritis'
  | 'konsentrasi'
  | 'daya_ingat'
  | 'pengertian_objek'
  | 'reproduksi_cerita'
  | 'menggambar_orang';

export type ObservationId =
  | 'emosi'
  | 'sosial'
  | 'kemandirian'
  | 'instruksi'
  | 'tempo';

export type ReadinessCategory = 'SIAP' | 'DIPERTIMBANGKAN' | 'BELUM_SIAP';

export type Gender = 'L' | 'P';

export interface SubtestDefinition {
  id: SubtestId;
  number: number;
  name: string;
  shortName: string;
  cluster: 'Persepsi Visual' | 'Motorik & Integrasi' | 'Kognitif & Penalaran' | 'Konsentrasi';
  maxScore: number;
  normTarget: number;
  description: string;
  scoringGuide: string;
  stimulationTips: string;
}

export interface ObservationDefinition {
  id: ObservationId;
  label: string;
  description: string;
}

export interface InstitutionProfile {
  institutionName: string;
  address: string;
  examinerName: string;
  examinerTitle: string;
  licenseNumber: string;
}

export interface StudentAssessment {
  id: string;
  studentName: string;
  gender: Gender;
  birthDate: string; // YYYY-MM-DD
  testDate: string; // YYYY-MM-DD
  schoolOrigin: string;
  targetSchool: string;
  parentName: string;
  scores: Record<SubtestId, number>;
  itemChecklists?: Partial<Record<SubtestId, boolean[]>>;
  observations: Record<ObservationId, number>; // 1..4
  examinerNotes: string;
  updatedAt: string;
}

export interface ChronologicalAge {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  formatted: string;
  normBandLabel: string;
  isBelowMinimumAge: boolean;
}

export interface AgeNormRule {
  id: string;
  label: string;
  minMonths: number;
  maxMonths: number; // exclusive
  readyMin: number;
  considerMin: number;
}

export interface NstEvaluationResult {
  age: ChronologicalAge;
  normRule: AgeNormRule;
  totalScore: number;
  maxTotalScore: number;
  percentage: number;
  category: ReadinessCategory;
  categoryLabel: string;
  categorySummary: string;
  observationAverage: number;
  clusterScores: {
    name: string;
    score: number;
    maxScore: number;
    percentage: number;
  }[];
  strongestSubtests: SubtestDefinition[];
  weakestSubtests: SubtestDefinition[];
  recommendationsForParents: string[];
  recommendationsForSchool: string[];
}
