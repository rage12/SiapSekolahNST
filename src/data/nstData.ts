import {
  AgeNormRule,
  InstitutionProfile,
  ObservationDefinition,
  StudentAssessment,
  SubtestDefinition,
  SubtestId,
} from '../types/nst';

export const SUBTESTS: SubtestDefinition[] = [
  {
    id: 'pengamatan_bentuk',
    number: 1,
    name: 'Pengamatan Bentuk & Membedakan',
    shortName: 'Bentuk',
    cluster: 'Persepsi Visual',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur ketelitian persepsi visual dalam membedakan kesamaan dan perbedaan bentuk geometris maupun gambar simbolik (kesiapan membaca awal).',
    scoringGuide:
      '1 poin per nomor yang dijawab tepat (maks. 8). Nilai ≥6 menunjukkan diskriminasi visual matang.',
    stimulationTips:
      'Latih dengan permainan mencocokkan bentuk, mencari perbedaan pada dua gambar identik, dan menyusun puzzle pola huruf/angka.',
  },
  {
    id: 'motorik_halus',
    number: 2,
    name: 'Motorik Halus & Koordinasi',
    shortName: 'Motorik',
    cluster: 'Motorik & Integrasi',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur keluwesan koordinasi mata-tangan, kontrol tekanan pensil, dan ketepatan mengikuti garis/pola (kesiapan menulis).',
    scoringGuide:
      'Evaluasi ketepatan tarikan garis tidak keluar jalur, konsistensi lengkungan, dan kontrol jari.',
    stimulationTips:
      'Perbanyak aktivitas meronce, menggunting mengikuti pola lengkung, bermain plastisin, dan menebalkan garis putus-putus.',
  },
  {
    id: 'besar_jumlah',
    number: 3,
    name: 'Pengertian Besar, Jumlah & Perbandingan',
    shortName: 'Kuantitas',
    cluster: 'Kognitif & Penalaran',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur pemahaman konsep ukuran (besar-kecil, panjang-pendek), kuantitas (banyak-sedikit), dan relasi perbandingan (kesiapan berhitung).',
    scoringGuide:
      '1 poin untuk setiap perbandingan ukuran, urutan jumlah, atau konsep ruang yang dijawab tepat.',
    stimulationTips:
      'Ajak anak membandingkan benda nyata sehari-hari (lebih berat, lebih tinggi, menghitung jumlah buah, mengelompokkan ukuran).',
  },
  {
    id: 'pengamatan_tajam',
    number: 4,
    name: 'Pengamatan Tajam (Detail Visual)',
    shortName: 'Tajam',
    cluster: 'Persepsi Visual',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur kepekaan menangkap detail gambar yang hilang, tersembunyi, atau elemen yang tidak lengkap secara cepat dan akurat.',
    scoringGuide:
      'Skor berdasarkan ketepatan anak mengidentifikasi bagian gambar yang hilang atau tersembunyi pada 8 soal.',
    stimulationTips:
      'Gunakan buku aktivitas "temukan benda tersembunyi" (hidden objects) dan melengkapi gambar setengah jadi.',
  },
  {
    id: 'berpikir_kritis',
    number: 5,
    name: 'Berpikir Kritis & Logika Gambar',
    shortName: 'Kritis',
    cluster: 'Kognitif & Penalaran',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur kemampuan penalaran logis awal, melihat hubungan sebab-akibat sederhana, serta menemukan kejanggalan dalam situasi gambar.',
    scoringGuide:
      '1 poin tiap jawaban yang mampu mengenali hal janggal atau melengkapi urutan logis gambar.',
    stimulationTips:
      'Diskusikan cerita bergambar sambil bertanya "mengapa", "apa yang aneh di gambar ini", dan "apa yang terjadi selanjutnya".',
  },
  {
    id: 'konsentrasi',
    number: 6,
    name: 'Konsentrasi & Ketahanan Perhatian',
    shortName: 'Konsentrasi',
    cluster: 'Konsentrasi',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur kemampuan memusatkan perhatian secara berkelanjutan tanpa mudah terdistraksi dalam mengerjakan tugas terstruktur.',
    scoringGuide:
      'Skor dihitung dari jumlah target simbol yang ditandai tepat tanpa kesalahan/terlewat dalam batas waktu.',
    stimulationTips:
      'Latih tugas fokus bertahap 10–15 menit dengan timer ringan (mis. mencoret simbol tertentu, menyortir manik-manik).',
  },
  {
    id: 'daya_ingat',
    number: 7,
    name: 'Daya Ingat Visual Jangka Pendek',
    shortName: 'Daya Ingat',
    cluster: 'Persepsi Visual',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur kapasitas memori kerja visual untuk mengingat posisi, objek, dan urutan stimulus setelah stimulus ditutup.',
    scoringGuide:
      '1 poin per objek/urutan yang berhasil diingat dan diidentifikasi kembali secara akurat.',
    stimulationTips:
      'Mainkan permainan kartu memori (memory match), mengingat 4–6 benda di atas meja lalu menutupnya dengan kain.',
  },
  {
    id: 'pengertian_objek',
    number: 8,
    name: 'Pengertian Objek & Penilaian Situasi',
    shortName: 'Objek',
    cluster: 'Kognitif & Penalaran',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur pengetahuan umum tentang fungsi benda sehari-hari serta pemahaman aturan sosial dan penilaian situasi praktis.',
    scoringGuide:
      'Nilai ketepatan memilih pasangan fungsi objek atau tindakan yang sesuai dalam situasi sosial anak.',
    stimulationTips:
      'Libatkan anak dalam rutinitas rumah sambil menjelaskan fungsi alat dan berdiskusi tentang etika/aturan di tempat umum.',
  },
  {
    id: 'reproduksi_cerita',
    number: 9,
    name: 'Reproduksi Cerita & Pemahaman Verbal',
    shortName: 'Verbal',
    cluster: 'Kognitif & Penalaran',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur daya simak auditori, pemahaman alur cerita lisan, serta kemampuan menceritakan kembali isi pokok cerita secara runtut.',
    scoringGuide:
      '1 poin untuk setiap unsur pokok cerita (tokoh, peristiwa, urutan, penyelesaian) yang dapat dijawab/diulang.',
    stimulationTips:
      'Bacakan buku cerita pendek setiap malam dan minta anak menceritakan kembali 3 kejadian penting dari cerita tersebut.',
  },
  {
    id: 'menggambar_orang',
    number: 10,
    name: 'Menggambar Orang (Integrasi Skema Tubuh)',
    shortName: 'Gambar Orang',
    cluster: 'Motorik & Integrasi',
    maxScore: 8,
    normTarget: 6,
    description:
      'Mengukur kematangan konsep skema tubuh, integrasi visual-motorik, dan kematangan kognitif non-verbal melalui kelengkapan figur manusia.',
    scoringGuide:
      'Nilai kelengkapan bagian tubuh (kepala, mata, hidung, mulut, badan, lengan, jari, kaki, proporsi pakaian).',
    stimulationTips:
      'Ajak anak menggambar figur anggota keluarga secara bebas dan menyebutkan detail bagian tubuh beserta fungsinya.',
  },
];

export const OBSERVATIONS: ObservationDefinition[] = [
  {
    id: 'emosi',
    label: 'Regulasi Emosi & Toleransi Frustrasi',
    description: 'Tetap tenang saat menghadapi soal sulit dan tidak mudah menangis/menyerah.',
  },
  {
    id: 'sosial',
    label: 'Interaksi Sosial & Kerja Sama',
    description: 'Nyaman berkomunikasi dengan penguji/teman sebaya dan mau berbagi giliran.',
  },
  {
    id: 'kemandirian',
    label: 'Kemandirian & Kepercayaan Diri',
    description: 'Berani mengerjakan tugas tanpa terus-menerus menoleh atau menunggu pendamping.',
  },
  {
    id: 'instruksi',
    label: 'Pemahaman & Kepatuhan Instruksi',
    description: 'Mampu menyimak arahan klasikal maupun individual dan langsung mempraktikkannya.',
  },
  {
    id: 'tempo',
    label: 'Tempo & Ketekunan Kerja',
    description: 'Bekerja dengan ritme stabil, tidak tergesa-gesa atau terlalu lambat tertinggal.',
  },
];

export const AGE_NORM_RULES: AgeNormRule[] = [
  {
    id: 'under_5_6',
    label: 'Di bawah 5;6 tahun',
    minMonths: 0,
    maxMonths: 66,
    readyMin: 60,
    considerMin: 50,
  },
  {
    id: '5_6_to_5_11',
    label: '5;6 – 5;11 tahun',
    minMonths: 66,
    maxMonths: 72,
    readyMin: 60,
    considerMin: 50,
  },
  {
    id: '6_0_to_6_5',
    label: '6;0 – 6;5 tahun',
    minMonths: 72,
    maxMonths: 78,
    readyMin: 63,
    considerMin: 53,
  },
  {
    id: '6_6_to_6_11',
    label: '6;6 – 6;11 tahun',
    minMonths: 78,
    maxMonths: 84,
    readyMin: 66,
    considerMin: 56,
  },
  {
    id: '7_0_plus',
    label: '7;0 tahun ke atas',
    minMonths: 84,
    maxMonths: 240,
    readyMin: 68,
    considerMin: 58,
  },
];

export const DEFAULT_INSTITUTION: InstitutionProfile = {
  institutionName: 'Layanan Psikologi Perkembangan & Edukasi Anak',
  address: 'Jl. Pendidikan Terpadu No. 18, Jakarta Selatan',
  examinerName: 'Nadia Kusuma, M.Psi., Psikolog',
  examinerTitle: 'Psikolog Pendidikan & Perkembangan Anak',
  licenseNumber: 'SIPP: 1408-21-2-1',
};

export function createEmptyScores(defaultScore = 0): Record<SubtestId, number> {
  return {
    pengamatan_bentuk: defaultScore,
    motorik_halus: defaultScore,
    besar_jumlah: defaultScore,
    pengamatan_tajam: defaultScore,
    berpikir_kritis: defaultScore,
    konsentrasi: defaultScore,
    daya_ingat: defaultScore,
    pengertian_objek: defaultScore,
    reproduksi_cerita: defaultScore,
    menggambar_orang: defaultScore,
  };
}

export const SAMPLE_ASSESSMENTS: StudentAssessment[] = [
  {
    id: 'nst-sample-1',
    studentName: 'Alya Kirana Putri',
    gender: 'P',
    birthDate: '2020-07-14',
    testDate: '2026-12-01',
    schoolOrigin: 'TK Pertiwi Mandiri',
    targetSchool: 'SDN Harapan Nusantara 01',
    parentName: 'Budi Santoso',
    scores: {
      pengamatan_bentuk: 7,
      motorik_halus: 7,
      besar_jumlah: 8,
      pengamatan_tajam: 7,
      berpikir_kritis: 7,
      konsentrasi: 6,
      daya_ingat: 7,
      pengertian_objek: 8,
      reproduksi_cerita: 7,
      menggambar_orang: 7,
    },
    observations: {
      emosi: 4,
      sosial: 4,
      kemandirian: 4,
      instruksi: 4,
      tempo: 3,
    },
    examinerNotes:
      'Ananda menunjukkan antusiasme tinggi dan memahami instruksi dengan cepat. Kemampuan penalaran kuantitas serta pengetahuan situasi sehari-hari sangat menonjol.',
    updatedAt: '2026-12-01T09:30:00.000Z',
  },
  {
    id: 'nst-sample-2',
    studentName: 'Raka Pratama Wijaya',
    gender: 'L',
    birthDate: '2020-11-22',
    testDate: '2026-12-02',
    schoolOrigin: 'PAUD Tunas Ceria',
    targetSchool: 'SD Islam Al-Azhar 12',
    parentName: 'Dewi Anggraini',
    scores: {
      pengamatan_bentuk: 6,
      motorik_halus: 4,
      besar_jumlah: 6,
      pengamatan_tajam: 5,
      berpikir_kritis: 6,
      konsentrasi: 5,
      daya_ingat: 6,
      pengertian_objek: 6,
      reproduksi_cerita: 6,
      menggambar_orang: 4,
    },
    observations: {
      emosi: 3,
      sosial: 3,
      kemandirian: 2,
      instruksi: 3,
      tempo: 2,
    },
    examinerNotes:
      'Pemahaman verbal dan logika cukup baik untuk usianya, namun koordinasi motorik halus dan ketahanan konsentrasi masih perlu stimulasi terarah sebelum masuk kelas 1.',
    updatedAt: '2026-12-02T11:15:00.000Z',
  },
  {
    id: 'nst-sample-3',
    studentName: 'Kenzo Alvaro',
    gender: 'L',
    birthDate: '2021-04-08',
    testDate: '2026-12-03',
    schoolOrigin: 'TK Bintang Kecil',
    targetSchool: 'SDN Mentari 03',
    parentName: 'Hendra Gunawan',
    scores: {
      pengamatan_bentuk: 5,
      motorik_halus: 4,
      besar_jumlah: 5,
      pengamatan_tajam: 4,
      berpikir_kritis: 4,
      konsentrasi: 4,
      daya_ingat: 5,
      pengertian_objek: 5,
      reproduksi_cerita: 5,
      menggambar_orang: 4,
    },
    observations: {
      emosi: 2,
      sosial: 3,
      kemandirian: 2,
      instruksi: 2,
      tempo: 2,
    },
    examinerNotes:
      'Usia kronologis berada pada batas bawah norma (5 tahun 7 bulan). Ananda mudah terdistraksi suara sekitar dan membutuhkan pengulangan instruksi saat tugas menulis/menggambar.',
    updatedAt: '2026-12-03T14:00:00.000Z',
  },
];
