export interface DplDimension {
  id: string;
  number: number;
  name: string;
  shortName: string;
  description: string;
  examplesMI: string[];
}

export interface KbcValue {
  id: string;
  number: number;
  name: string;
  shortName: string;
  description: string;
}

export interface ActivityPreset {
  id: string;
  title: string;
  kelas: string;
  theme: string;
  activity: string;
  product: string;
}

export interface TeacherInput {
  madrasahName: string;
  academicYear: string;
  grade: string;
  semester: string;
  activityNameOrTheme: string;
  activityForm: string;
  productOrResult: string;
  preferredDpl: string[];
  preferredKbc: string[];
}

export interface DplExplanationItem {
  dimension: string;
  achievementExplanation: string;
}

export interface KbcImplementationItem {
  valueName: string;
  implementation: string;
}

export interface RdmDescriptionVariant {
  level: 'Sangat Baik' | 'Sesuai Harapan' | 'Perlu Bimbingan';
  label: string;
  description: string;
}

export interface ExecutionStageItem {
  tahap: string;
  durasi: string;
  aktivitasGuru: string;
  aktivitasSiswa: string;
}

export interface ObservationRubricItem {
  aspek: string;
  perluBimbingan: string;
  sesuaiHarapan: string;
  sangatBaik: string;
}

export interface GeneratedRdmPlan {
  id: string;
  createdAt: string;
  input: TeacherInput;
  namaKegiatan: string;
  temaKegiatan: string;
  latarBelakang: string;
  tujuanKegiatan: string[];
  deskripsiPelaksanaan: string;
  dplTerpilih: string[];
  penjelasanDpl: DplExplanationItem[];
  kbcTerpilih: string[];
  implementasiPancaCinta: KbcImplementationItem[];
  indikatorKetercapaian: string[];
  bentukAsesmenDanBukti: {
    bentukAsesmen: string[];
    buktiKegiatan: string[];
  };
  tahapanPelaksanaan?: ExecutionStageItem[];
  rubrikObservasi?: ObservationRubricItem[];
  deskripsiRdmUtama: string;
  variasiDeskripsiRdm: RdmDescriptionVariant[];
}

export const DPL_DIMENSIONS: DplDimension[] = [
  {
    id: 'keimanan',
    number: 1,
    name: 'Keimanan dan Ketakwaan terhadap Tuhan Yang Maha Esa',
    shortName: 'Keimanan & Ketakwaan',
    description:
      'Peserta didik menunjukkan keimanan, menjalankan ibadah sesuai ajaran agama, berakhlak mulia, bersyukur, jujur, amanah, dan membiasakan perilaku terpuji dalam kehidupan sehari-hari.',
    examplesMI: [
      'Berdoa sebelum dan sesudah kegiatan.',
      'Melaksanakan ibadah dengan tertib.',
      'Membiasakan salam, sopan santun, dan berkata jujur.',
      'Menunjukkan rasa syukur dan kepedulian.',
    ],
  },
  {
    id: 'kewargaan',
    number: 2,
    name: 'Kewargaan',
    shortName: 'Kewargaan',
    description:
      'Peserta didik memiliki rasa cinta tanah air, menghargai keberagaman, menaati aturan, bertanggung jawab, serta menunjukkan kepedulian terhadap lingkungan sosial dan bangsa.',
    examplesMI: [
      'Menghormati guru dan teman.',
      'Mengikuti upacara dengan tertib.',
      'Menghargai perbedaan suku, budaya, dan bahasa.',
      'Melaksanakan tugas piket dan menaati tata tertib.',
    ],
  },
  {
    id: 'penalaran-kritis',
    number: 3,
    name: 'Penalaran Kritis',
    shortName: 'Penalaran Kritis',
    description:
      'Peserta didik mampu mengamati, mengidentifikasi masalah, mengajukan pertanyaan, mengumpulkan informasi, membandingkan, dan menyimpulkan berdasarkan alasan yang logis.',
    examplesMI: [
      'Mengamati permasalahan di lingkungan sekolah.',
      'Mengajukan pertanyaan yang relevan.',
      'Membedakan fakta dan pendapat sederhana.',
      'Menyampaikan kesimpulan berdasarkan hasil pengamatan.',
    ],
  },
  {
    id: 'kreativitas',
    number: 4,
    name: 'Kreativitas',
    shortName: 'Kreativitas',
    description:
      'Peserta didik mampu menghasilkan gagasan, karya, atau solusi sederhana yang baru dan bermanfaat sesuai kemampuan dan potensi dirinya.',
    examplesMI: [
      'Membuat kerajinan dari barang bekas.',
      'Menghasilkan karya seni.',
      'Membuat poster kebersihan.',
      'Mengembangkan ide dalam kegiatan kelompok.',
    ],
  },
  {
    id: 'kolaborasi',
    number: 5,
    name: 'Kolaborasi',
    shortName: 'Kolaborasi',
    description:
      'Peserta didik mampu bekerja sama, berbagi tugas, saling membantu, menghargai pendapat, dan bertanggung jawab dalam mencapai tujuan bersama.',
    examplesMI: [
      'Aktif dalam kerja kelompok.',
      'Membantu teman yang mengalami kesulitan.',
      'Berbagi tugas secara adil.',
      'Menghargai pendapat anggota kelompok.',
    ],
  },
  {
    id: 'kemandirian',
    number: 6,
    name: 'Kemandirian',
    shortName: 'Kemandirian',
    description:
      'Peserta didik mampu mengenali kemampuan dirinya, mengatur kegiatan, menyelesaikan tugas, mengambil keputusan sederhana, serta bertanggung jawab tanpa selalu bergantung kepada orang lain.',
    examplesMI: [
      'Menyiapkan perlengkapan kegiatan sendiri.',
      'Menyelesaikan tugas tepat waktu.',
      'Berani mencoba hal baru.',
      'Bertanggung jawab terhadap tugas pribadi.',
    ],
  },
  {
    id: 'kesehatan',
    number: 7,
    name: 'Kesehatan',
    shortName: 'Kesehatan',
    description:
      'Peserta didik membiasakan pola hidup bersih dan sehat, menjaga kebugaran fisik, memperhatikan kesehatan diri, serta menjaga kebersihan lingkungan.',
    examplesMI: [
      'Mencuci tangan dengan benar.',
      'Membawa bekal sehat.',
      'Melaksanakan kegiatan olahraga.',
      'Menjaga kebersihan kelas dan lingkungan.',
    ],
  },
  {
    id: 'komunikasi',
    number: 8,
    name: 'Komunikasi',
    shortName: 'Komunikasi',
    description:
      'Peserta didik mampu menyampaikan gagasan, informasi, perasaan, dan pendapat secara santun, jelas, serta mampu mendengarkan dan memahami orang lain.',
    examplesMI: [
      'Berani berbicara di depan kelas.',
      'Menyampaikan pendapat dengan santun.',
      'Mendengarkan penjelasan guru dan teman.',
      'Mempresentasikan hasil kegiatan.',
    ],
  },
];

export const KBC_VALUES: KbcValue[] = [
  {
    id: 'cinta-allah-rasul',
    number: 1,
    name: 'Cinta Allah SWT dan Rasul-Nya',
    shortName: 'Cinta Allah & Rasul-Nya',
    description:
      'Membentuk peserta didik yang taat beribadah, bersyukur, berakhlak mulia, meneladani Rasulullah, dan menjalankan ajaran agama dalam kehidupan sehari-hari.',
  },
  {
    id: 'cinta-ilmu',
    number: 2,
    name: 'Cinta Ilmu',
    shortName: 'Cinta Ilmu',
    description:
      'Menumbuhkan rasa ingin tahu, semangat belajar, gemar membaca, rajin mencari pengetahuan, berpikir kritis, dan menghargai ilmu pengetahuan.',
  },
  {
    id: 'cinta-lingkungan',
    number: 3,
    name: 'Cinta Lingkungan',
    shortName: 'Cinta Lingkungan',
    description:
      'Membiasakan perilaku menjaga kebersihan, merawat tanaman, menghemat air dan energi, mengurangi sampah, serta melestarikan alam.',
  },
  {
    id: 'cinta-diri-sesama',
    number: 4,
    name: 'Cinta Diri dan Sesama Manusia',
    shortName: 'Cinta Diri & Sesama',
    description:
      'Menumbuhkan rasa percaya diri, menjaga kesehatan, menyayangi keluarga, menghormati guru, menghargai teman, peduli, berbagi, dan saling membantu.',
  },
  {
    id: 'cinta-tanah-air',
    number: 5,
    name: 'Cinta Tanah Air',
    shortName: 'Cinta Tanah Air',
    description:
      'Menumbuhkan rasa bangga terhadap bangsa Indonesia, menghargai keberagaman, mengenal budaya daerah, menjaga persatuan, dan mencintai produk serta budaya Indonesia.',
  },
];

export const GRADE_OPTIONS = [
  { value: 'Kelas 1', phase: 'Fase A', note: 'Usia 6–7 tahun · Konkret, pembiasaan sederhana' },
  { value: 'Kelas 2', phase: 'Fase A', note: 'Usia 7–8 tahun · Pembiasaan & pengamatan dasar' },
  { value: 'Kelas 3', phase: 'Fase B', note: 'Usia 8–9 tahun · Kerja kelompok & karya terarah' },
  { value: 'Kelas 4', phase: 'Fase B', note: 'Usia 9–10 tahun · Eksplorasi & presentasi sederhana' },
  { value: 'Kelas 5', phase: 'Fase C', note: 'Usia 10–11 tahun · Proyek kolaboratif & analisis' },
  { value: 'Kelas 6', phase: 'Fase C', note: 'Usia 11–12 tahun · Proyek mandiri, refleksi & kepemimpinan' },
];

export const ACTIVITY_PRESETS: ActivityPreset[] = [
  {
    id: 'jumat-bersih-toga',
    title: 'Gerakan Madrasah Hijau & Kebun Toga',
    kelas: 'Kelas 4',
    theme: 'Merawat Bumi Sebagai Wujud Syukur Kepada Allah SWT',
    activity:
      'Peserta didik secara berkelompok membersihkan area kelas, memilah sampah organik dan anorganik, menanam tanaman obat keluarga (jahe, kunyit, serai) di pot daur ulang, serta mencatat pertumbuhan tanaman selama 4 minggu.',
    product: 'Pot tanaman TOGA berlabel nama tanaman & manfaatnya, serta buku catatan pengamatan kelompok.',
  },
  {
    id: 'market-day-kreatif',
    title: 'Market Day Wirausaha Cilik Berakhlak',
    kelas: 'Kelas 5',
    theme: 'Kreatif, Jujur, dan Mandiri dalam Bermuamalah',
    activity:
      'Peserta didik merancang makanan sehat tradisional atau kerajinan dari barang bekas, menghitung modal sederhana, mempromosikan karya secara santun, dan mempraktikkan jual beli jujur bersama warga madrasah.',
    product: 'Produk jajanan sehat atau kerajinan daur ulang, poster promosi, dan catatan transaksi sederhana.',
  },
  {
    id: 'pesantren-ramadhan',
    title: 'Pesantren Kilat & Berbagi Berkah Ramadhan',
    kelas: 'Kelas 3',
    theme: 'Meneladani Akhlak Rasulullah dalam Ibadah dan Kepedulian',
    activity:
      'Peserta didik mengikuti pembiasaan salat dhuha berjamaah, tadarus surat pendek, mendengarkan kisah keteladanan Nabi, serta menyiapkan dan membagikan paket takjil sederhana kepada teman dan warga sekitar.',
    product: 'Jurnal harian ibadah Ramadhan dan kartu ucapan doa buatan tangan untuk penerima santunan.',
  },
  {
    id: 'literasi-budaya',
    title: 'Pekan Literasi & Pentas Budaya Nusantara',
    kelas: 'Kelas 2',
    theme: 'Mengenal Keberagaman Budaya Bangsa Indonesia',
    activity:
      'Peserta didik membaca buku cerita rakyat Nusantara, menggambar pakaian atau rumah adat daerah secara berkelompok, dan membawakan lagu daerah atau cerita singkat di depan kelas dengan percaya diri.',
    product: 'Poster gambar budaya daerah dan penampilan lagu/cerita rakyat Nusantara.',
  },
];

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}
