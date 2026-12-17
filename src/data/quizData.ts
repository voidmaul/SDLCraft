import type { SdlcPhaseId } from "./sdlcData";

export type QuizPhase = SdlcPhaseId | "Model Selection" | "Roles & Collaboration";

/** Label tampilan untuk badge fase di kuis dan layar ulasan. */
export const quizPhaseLabels: Record<QuizPhase, string> = {
  planning: "Planning",
  analysis: "Analysis",
  design: "Design",
  development: "Development",
  testing: "Testing",
  deployment: "Deployment",
  maintenance: "Maintenance",
  "Model Selection": "Model Selection",
  "Roles & Collaboration": "Peran & Kolaborasi Tim",
};

export function getQuizPhaseLabel(phase: QuizPhase): string {
  return quizPhaseLabels[phase];
}

export interface QuizOption {
  id: string;
  text: string;
}

/** Tipe soal yang didukung UI, reducer, dan penyimpanan sesi. */
export type QuizQuestionType = "single-choice" | "sata" | "matching";

/** Tingkat kesulitan yang dipetakan ke taksonomi Bloom C1-C5. */
export type QuizDifficulty = "easy" | "medium" | "hard" | "expert";

/** Lima kompetensi utama yang dipetakan ke setiap soal (REQ-QZ-03). */
export type QuizCompetency =
  | "requirements"
  | "design"
  | "qa"
  | "pm"
  | "documentation";

export interface MatchingPair {
  leftId: string;
  leftText: string;
  rightId: string;
  rightText: string;
}

export interface QuizQuestion {
  id: number;
  phase: QuizPhase;
  /** Tipe soal. Data lama tanpa field ini diperlakukan sebagai single-choice. */
  type: QuizQuestionType;
  /** easy = C1, medium = C2, hard = C3, expert = C4-C5. */
  difficulty: QuizDifficulty;
  competency: QuizCompetency;
  scenario: string;
  question: string;
  options: QuizOption[];
  /**
   * Kunci untuk single-choice. Untuk SATA berisi id kunci pertama agar tetap
   * kompatibel dengan konsumen lama; kunci lengkap ada di `correctOptionIds`.
   */
  correctOptionId: string;
  /** Kunci lengkap untuk soal SATA (Select All That Apply). */
  correctOptionIds?: string[];
  /** Penjelasan satu kalimat mengapa setiap opsi kunci pada soal SATA wajib dipilih. */
  correctOptionRationales?: Record<string, string>;
  /** Daftar pasangan untuk soal matching. */
  pairs?: MatchingPair[];
  /** Kunci matching: `leftId` -> `rightId`. */
  correctPairs?: Record<string, string>;
  explanation: string;
  /**
   * Penjelasan opsi pengecoh. Untuk single-choice/SATA di-key dengan option id;
   * untuk matching di-key dengan `leftId` dan menjelaskan pasangan yang sering
   * tertukar.
   */
  wrongExplanations: Record<string, string>;
  /** Petunjuk singkat untuk remediasi sebelum pembahasan lengkap. */
  hint?: string;
}

export const EXPRESS_QUIZ_QUESTION_IDS: readonly number[] = [1, 3, 5, 6, 7, 8, 9];

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    phase: "planning",
    type: "single-choice",
    difficulty: "easy",
    competency: "requirements",
    scenario:
      "Anda ditunjuk sebagai Business Analyst untuk proyek pengembangan sistem informasi manajemen aset di sebuah BUMN. Direktur IT meminta Anda segera mulai coding karena anggaran sudah cair.",
    question:
      "Sebagai BA yang profesional, langkah pertama yang harus Anda lakukan adalah...",
    options: [
      {
        id: "a",
        text: "Berkoordinasi dengan PM menyusun Project Charter serta mendukung studi kelayakan sebelum pengembangan dimulai.",
      },
      {
        id: "b",
        text: "Menyusun backlog teknis dan memulai spike coding terbatas agar kebutuhan cepat tervalidasi.",
      },
      {
        id: "c",
        text: "Membuat wireframe awal untuk memvalidasi pemahaman solusi bersama direktur IT.",
      },
      {
        id: "d",
        text: "Menetapkan tech stack bersama tech lead agar estimasi biaya proyek lebih akurat.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Project Charter adalah artefak manajemen proyek yang disusun PM; BA berperan menyediakan konteks bisnis, business case, dan kebutuhan awal, lalu bersama PM memastikan studi kelayakan selesai sebelum aktivitas teknis. Tanpa itu, tim berisiko membangun sistem yang salah, melebihi anggaran, atau gagal memenuhi kebutuhan bisnis.",
    wrongExplanations: {
      b: "Spike coding terdengar produktif, tetapi tetap merupakan pekerjaan implementasi sebelum ruang lingkup, business case, dan kelayakan disepakati. Hasilnya bisa tidak relevan dengan kebutuhan bisnis.",
      c: "Wireframe adalah artefak fase Design. Membuatnya sebelum analisis kebutuhan membuat solusi berisi tebakan, bukan kebutuhan yang tervalidasi.",
      d: "Tech stack dipilih di fase Design setelah kebutuhan dan batasan jelas. Menetapkannya lebih dulu mengunci solusi dan berisiko menimbulkan technical debt.",
    },
    hint: "Perhatikan kepemilikan artefak: charter adalah ranah PM, sedangkan BA memasok konteks bisnis dan kelayakan.",
  },
  {
    id: 2,
    phase: "planning",
    type: "single-choice",
    difficulty: "easy",
    competency: "pm",
    scenario:
      "Tim Anda sedang melakukan Studi Kelayakan untuk sistem e-procurement senilai Rp 2,4 miliar. CFO mempertanyakan mengapa proyek ini layak dilanjutkan dari sisi finansial.",
    question:
      "Komponen utama apa yang harus ada dalam Studi Kelayakan untuk menjawab pertanyaan CFO tersebut?",
    options: [
      {
        id: "a",
        text: "Model data konseptual (ERD) untuk memperkirakan kompleksitas sistem dan biaya integrasi.",
      },
      {
        id: "b",
        text: "Analisis ROI, payback period, dan proyeksi penghematan biaya operasional.",
      },
      {
        id: "c",
        text: "Mockup dashboard eksekutif yang menunjukkan kemudahan penggunaan sistem.",
      },
      {
        id: "d",
        text: "Perbandingan tech stack dan lisensi untuk menekan biaya operasional jangka panjang.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Feasibility Study dari sisi finansial (Economic Feasibility) harus mencakup Cost-Benefit Analysis (CBA), Return on Investment (ROI), payback period, dan Total Cost of Ownership (TCO). Ini adalah bahasa yang dipahami CFO untuk mengevaluasi kelayakan investasi teknologi.",
    wrongExplanations: {
      a: "ERD membantu memahami kompleksitas teknis, tetapi belum menjawab pertanyaan CFO tentang manfaat finansial, waktu pengembalian, dan penghematan.",
      c: "Mockup menunjukkan nilai pengalaman pengguna, bukan nilai investasi. CFO membutuhkan angka manfaat dan biaya, bukan tampilan antarmuka.",
      d: "Perbandingan lisensi hanya sebagian dari biaya. Tanpa proyeksi manfaat, ROI, dan payback period, analisis belum memenuhi kerangka kelayakan ekonomi.",
    },
    hint: "CFO berbicara dalam bahasa manfaat vs biaya: ROI, payback period, dan penghematan operasional.",
  },
  {
    id: 3,
    phase: "analysis",
    type: "single-choice",
    difficulty: "easy",
    competency: "requirements",
    scenario:
      "Anda adalah System Analyst di proyek sistem manajemen belajar kampus (LMS). Saat wawancara, mahasiswa meminta seluruh materi video bisa diunduh untuk diputar luring, sementara tim dosen khawatir materi berhak cipta tersebar di luar kampus.",
    question:
      "Apa tujuan utama tahap Analysis ketika menghadapi dua kebutuhan pengguna yang saling bertentangan seperti ini?",
    options: [
      {
        id: "a",
        text: "Memilih permintaan mahasiswa secara sepihak karena jumlah penggunanya lebih banyak.",
      },
      {
        id: "b",
        text: "Menggali akar kebutuhan kedua pihak, mendokumentasikan batasan, dan menyepakati solusi resmi di dalam SRS.",
      },
      {
        id: "c",
        text: "Menyerahkan keputusan sepenuhnya kepada programmer saat proses coding berlangsung.",
      },
      {
        id: "d",
        text: "Menunda seluruh fitur pemutar video hingga aplikasi selesai dirilis ke produksi.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Fase Analysis bertujuan menyelaraskan kebutuhan pengguna yang bertentangan melalui klarifikasi dan kompromi terukur (misalnya fitur unduh terenkripsi khusus di aplikasi kampus), lalu menguncinya di dokumen SRS sebelum desain dimulai.",
    wrongExplanations: {
      a: "Mengabaikan kekhawatiran dosen berisiko melanggar hak cipta dan membuat sistem ditolak oleh pemilik materi.",
      c: "Programmer tidak seharusnya menebak kebijakan bisnis di tengah proses coding tanpa dasar spesifikasi.",
      d: "Menunda fitur inti tanpa analisis hanya memindahkan masalah ke fase berikutnya.",
    },
    hint: "Ingat fungsi utama dokumen SRS sebagai titik temu antara kebutuhan pengguna dan batasan bisnis.",
  },
  {
    id: 4,
    phase: "analysis",
    type: "single-choice",
    difficulty: "easy",
    competency: "pm",
    scenario:
      "Tim proyek sistem informasi logistik sudah masuk minggu ke-3 fase Analysis. Klien baru saja menyampaikan kebutuhan tambahan yang 'terlupakan': integrasi real-time dengan 5 vendor eksternal via API. Ini secara signifikan memperluas ruang lingkup proyek.",
    question: "Sebagai Business Analyst, respons yang paling tepat adalah...",
    options: [
      {
        id: "a",
        text: "Menambahkan kebutuhan ke SRS dan memberi tahu PM agar tim segera menyesuaikan estimasi serta jadwal.",
      },
      {
        id: "b",
        text: "Menolak karena tidak tercantum di Project Charter, lalu menyarankan klien mengajukan proyek baru.",
      },
      {
        id: "c",
        text: "Catat di CR log, tautkan ke SRS via requirement ID, impact analysis, persetujuan sponsor.",
      },
      {
        id: "d",
        text: "Meminta developer menyiapkan integrasi API sambil menunggu persetujuan sponsor, karena waktu klien mendesak.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Sejak fase Analysis, setiap perubahan harus terlacak: beri requirement ID, catat di Change Request log, tautkan ke SRS, lakukan impact analysis terhadap scope/timeline/biaya, lalu minta persetujuan sponsor. Traceability mencegah kebutuhan 'hilang' atau berubah tanpa jejak dan memudahkan audit.",
    wrongExplanations: {
      a: "Mencatat di SRS dan memberi tahu PM terdengar rapi, tetapi belum ada impact analysis formal, keputusan sponsor, maupun penyesuaian kontrak yang mengikat.",
      b: "Menolak mentah-mentah tidak profesional. Kebutuhan bisnis bisa valid dan perlu dievaluasi dampaknya sebelum diputuskan.",
      d: "Implementasi sebelum persetujuan formal berisiko membuang waktu developer jika scope, biaya, atau jadwal akhirnya tidak disetujui.",
    },
    hint: "Fokus pada jejak perubahan: requirement ID, CR log, dan tautan ke SRS.",
  },
  {
    id: 5,
    phase: "design",
    type: "single-choice",
    difficulty: "easy",
    competency: "design",
    scenario:
      "Anda sedang merancang basis data untuk aplikasi pemesanan tiket transportasi daring. Saat ini tabel TiketPemesanan menggabungkan kolom IDTiket, NamaPenumpang, NoHP, NamaRute, KotaAsal, KotaTujuan, dan HargaTiket dalam satu tabel tunggal.",
    question:
      "Mengapa struktur tabel tunggal seperti ini perlu dinormalisasi pada fase Design?",
    options: [
      {
        id: "a",
        text: "Agar data penumpang dan rute tidak ditulis berulang-ulang di setiap transaksi pemesanan tiket.",
      },
      {
        id: "b",
        text: "Supaya seluruh data bisa disimpan dalam satu file teks tanpa perlu relasi antar-tabel.",
      },
      {
        id: "c",
        text: "Agar ukuran kode antarmuka frontend menjadi lebih kecil saat dibuka di ponsel.",
      },
      {
        id: "d",
        text: "Untuk menghapus seluruh kunci utama (Primary Key) dari basis data.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Normalisasi (hingga 3NF) memisahkan entitas Penumpang, Rute, dan Pemesanan ke tabel masing-masing agar tidak terjadi duplikasi data berulang dan perubahan harga rute atau nomor HP cukup dilakukan di satu tempat.",
    wrongExplanations: {
      b: "Basis data relasional justru mengandalkan relasi antar-tabel melalui Primary Key dan Foreign Key.",
      c: "Normalisasi basis data berkaitan dengan struktur penyimpanan di backend, bukan ukuran bundel frontend.",
      d: "Primary Key justru wajib ada di setiap tabel untuk mengidentifikasi baris secara unik.",
    },
    hint: "Bayangkan apa yang terjadi jika satu penumpang memesan 20 tiket berbeda pada tabel yang sama.",
  },
  {
    id: 6,
    phase: "development",
    type: "single-choice",
    difficulty: "medium",
    competency: "pm",
    scenario:
      "Klien meminta penambahan fitur payment gateway baru ketika proses coding proyek Waterfall sudah berjalan 80%. Fitur ini tidak ada dalam SRS yang telah disetujui dan akan mempengaruhi modul checkout, laporan keuangan, dan integrasi bank.",
    question:
      "Sebagai System Analyst, tindakan prosedural apa yang harus Anda lakukan?",
    options: [
      {
        id: "a",
        text: "Meminta developer menambahkan fitur ke modul checkout, sementara PM menyiapkan kontrak tambahan setelah demo.",
      },
      {
        id: "b",
        text: "Menolak karena SRS final, lalu mengarahkan klien ke backlog rilis berikutnya.",
      },
      {
        id: "c",
        text: "Memasukkan permintaan ke backlog pasca-proyek dan mencatatnya di release note agar tim tidak terganggu.",
      },
      {
        id: "d",
        text: "Hentikan modul terdampak, buat CR, impact analysis, kontrak tambahan, update SRS & test plan.",
      },
    ],
    correctOptionId: "d",
    explanation:
      "Meski coding sudah 80%, perubahan besar tidak boleh langsung dieksekusi. Urutan yang benar: (1) stop-the-line pada modul terdampak agar pekerjaan tidak menumpuk di atas asumsi lama, (2) buat Change Request formal, (3) impact analysis scope/timeline/biaya, (4) sepakati kontrak tambahan, (5) perbarui SRS dan test plan setelah disetujui.",
    wrongExplanations: {
      a: "Mengerjakan fitur sebelum CR dan persetujuan berisiko merusak modul yang sudah stabil serta menambah biaya dan jadwal tanpa kompensasi yang disepakati.",
      b: "Menolak tanpa evaluasi dampak tidak profesional. Kebutuhan bisnis bisa valid; Change Request adalah jalur yang benar untuk menilainya.",
      c: "Menyembunyikan implikasi biaya, jadwal, dan risiko dari klien adalah masalah transparansi dan dapat memicu sengketa kontrak.",
    },
    hint: "Jangan lanjut coding di modul yang akan berubah; hentikan dulu, baru proses perubahan secara formal.",
  },
  {
    id: 7,
    phase: "testing",
    type: "single-choice",
    difficulty: "medium",
    competency: "qa",
    scenario:
      "Tim QA menemukan 15 bug saat Blackbox Testing pada modul pembayaran. 3 di antaranya adalah bug kritis (sistem crash saat input nominal Rp 0), 7 adalah bug mayor (kalkulasi pajak salah), dan 5 adalah bug minor (typo label UI).",
    question:
      "Sebagai QA Lead, bagaimana Anda memprioritaskan penanganan bug ini?",
    options: [
      {
        id: "a",
        text: "Perbaiki sesuai urutan temuan (FIFO) agar proses verifikasi dan komunikasi dengan QA tetap sederhana.",
      },
      {
        id: "b",
        text: "Perbaiki bug minor dulu karena cepat selesai dan memberi tim waktu lebih tenang untuk bug besar.",
      },
      {
        id: "c",
        text: "Selesaikan bug kritis, lalu fungsional, terakhir tampilan dengan matriks prioritas.",
      },
      {
        id: "d",
        text: "Laporkan seluruh bug ke klien beserta rekomendasi QA, lalu eksekusi keputusan klien.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Bug triage menggunakan severity-priority matrix adalah standar industri. Bug Critical (crash, data loss, security breach) harus diselesaikan sebelum UAT dimulai karena dapat memblokir seluruh proses testing. Bug Mayor (fungsionalitas salah) diperbaiki berikutnya karena mempengaruhi akurasi bisnis. Bug Minor (kosmetik/UI) bisa dijadwalkan kemudian. Pendekatan ini memaksimalkan efektivitas tim dengan fokus pada risiko bisnis tertinggi.",
    wrongExplanations: {
      a: "FIFO tidak mempertimbangkan dampak bisnis. Bug kritis yang ditemukan terakhir bisa memblokir seluruh proses UAT.",
      b: "Quick win pada bug minor terasa produktif, tetapi menunda crash pada modul pembayaran menciptakan risiko bisnis yang tidak dapat diterima.",
      d: "Klien boleh dilibatkan, tetapi triage teknis adalah tanggung jawab QA Lead. Keputusan tetap harus berdasar matriks severity dan priority.",
    },
    hint: "Dampak bisnis dan kemungkinan crash lebih penting daripada kemudahan perbaikan.",
  },
  {
    id: 8,
    phase: "deployment",
    type: "single-choice",
    difficulty: "medium",
    competency: "qa",
    scenario:
      "Sistem informasi keuangan perusahaan siap dirilis ke produksi besok pagi. Tiba-tiba tim DevOps menemukan bahwa server produksi memiliki versi database yang berbeda (PostgreSQL 13) dari environment staging (PostgreSQL 15). Migration script sudah diuji di staging.",
    question:
      "Tindakan yang paling tepat sebagai System Analyst / DevOps Lead adalah...",
    options: [
      {
        id: "a",
        text: "Lanjutkan deployment sesuai jadwal, lalu jalankan ulang migration manual jika muncul error query.",
      },
      {
        id: "b",
        text: "Menunda rilis, menyamakan versi di lingkungan staging yang setara, serta menguji skrip migrasi dan rencana rollback sebelum deploy terjadwal.",
      },
      {
        id: "c",
        text: "Deploy dengan backup penuh; jika error, rollback cepat ke versi sebelumnya.",
      },
      {
        id: "d",
        text: "Tunda rilis dan upgrade server produksi ke versi staging agar sama, lalu deploy besok tanpa uji ulang.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Perbedaan versi database adalah risiko tinggi untuk sistem keuangan. Urutan aman: (1) tunda rilis, (2) siapkan environment staging-equivalent dengan versi yang sama seperti target produksi, (3) uji migration script dan rollback plan di sana, (4) baru deploy sesuai jadwal. Upgrade produksi langsung tanpa uji setara justru menambah risiko.",
    wrongExplanations: {
      a: "Menjalankan migration manual saat error berarti perubahan sudah menyentuh data produksi sebelum masalah dipahami. Ini berisiko korupsi data finansial.",
      c: "Backup dan rollback membantu pemulihan, tetapi belum menguji kompatibilitas migration script dengan versi database produksi. Risiko gagal saat deploy tetap tinggi.",
      d: "Menyamakan versi produksi ke staging tanpa menguji ulang migration dan rollback justru memindahkan risiko ke environment yang paling berbahaya.",
    },
    hint: "Parity dulu, uji migration + rollback di environment setara, baru deploy.",
  },
  {
    id: 9,
    phase: "maintenance",
    type: "single-choice",
    difficulty: "medium",
    competency: "qa",
    scenario:
      "Tiga bulan setelah peluncuran dompet pembayaran layanan publik, pengguna mengeluhkan halaman riwayat transaksi melambat dari 2 detik menjadi 40 detik karena jumlah transaksi melonjak 20 kali lipat.",
    question:
      "Langkah pertama yang paling tepat dilakukan tim Maintenance untuk menangani masalah performa ini adalah...",
    options: [
      {
        id: "a",
        text: "Menghapus data transaksi lama secara permanen agar ukuran tabel kembali kecil.",
      },
      {
        id: "b",
        text: "Menganalisis kueri basis data yang lambat dan menambahkan indeks pada kolom pencarian yang sering dipakai.",
      },
      {
        id: "c",
        text: "Meminta seluruh pengguna membuka halaman riwayat hanya pada malam hari.",
      },
      {
        id: "d",
        text: "Menulis ulang seluruh aplikasi dari awal menggunakan bahasa pemrograman lain.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Pada fase Maintenance, perlambatan akibat pertumbuhan data biasanya disebabkan oleh full table scan. Memeriksa execution plan kueri dan menambahkan indeks yang tepat adalah langkah terukur dan aman tanpa mengganggu data historis.",
    wrongExplanations: {
      a: "Menghapus riwayat transaksi pembayaran publik melanggar aturan audit dan merugikan pengguna.",
      c: "Membatasi jam akses pengguna tidak menyelesaikan akar masalah performa kueri.",
      d: "Menulis ulang seluruh aplikasi memakan biaya besar dan belum tentu menyelesaikan kueri yang tidak terindeks.",
    },
    hint: "Pikirkan cara mempercepat pencarian data di tabel besar tanpa menghapus data historis.",
  },
  {
    id: 10,
    phase: "Model Selection",
    type: "single-choice",
    difficulty: "medium",
    competency: "pm",
    scenario:
      "Perusahaan startup fintech ingin membangun aplikasi pinjaman online. Kebutuhan bisnis berubah cepat mengikuti regulasi OJK yang baru, tim developer terdiri dari 8 orang junior, dan investor meminta demo fungsional dalam 3 bulan.",
    question:
      "Model SDLC mana yang paling tepat direkomendasikan untuk situasi ini dan mengapa?",
    options: [
      {
        id: "a",
        text: "Waterfall dengan change control ketat, karena regulasi OJK menuntut dokumentasi dan jejak audit lengkap.",
      },
      {
        id: "b",
        text: "Prototype evolusioner, karena investor butuh demo cepat dan tim junior perlu umpan balik pengguna.",
      },
      {
        id: "c",
        text: "Spiral Model, karena risiko regulasi dan keamanan finansial perlu dievaluasi berulang di setiap siklus.",
      },
      {
        id: "d",
        text: "Agile Scrum: kebutuhan berubah cepat, tim kecil, demo 3 bulan; audit lewat DoD & dokumentasi.",
      },
    ],
    correctOptionId: "d",
    explanation:
      "Agile Scrum cocok karena kebutuhan berubah cepat, tim kecil, dan target demo 3 bulan. Regulasi ketat tidak otomatis berarti Waterfall: Agile dapat memenuhi audit bila Definition of Done mencakup dokumentasi, review kepatuhan, dan jejak perubahan yang disepakati sejak awal. Waterfall justru menyulitkan adaptasi terhadap regulasi yang bergerak.",
    wrongExplanations: {
      a: "Regulasi ketat tidak otomatis menuntut Waterfall. Yang penting adalah disiplin dokumentasi dan audit trail; Waterfall justru menyulitkan adaptasi saat aturan berubah cepat.",
      c: "Spiral unggul untuk proyek besar dan berisiko tinggi, tetapi membutuhkan tim berpengalaman serta upaya perencanaan yang berat untuk target demo 3 bulan.",
      b: "Prototype evolusioner cepat menghasilkan umpan balik, tetapi bukan framework manajemen proyek lengkap dengan sprint, peran, dan definisi selesai seperti Scrum.",
    },
    hint: "Regulasi ketat ≠ Waterfall. Yang menentukan adalah bagaimana kepatuhan dan dokumentasi dijalankan.",
  },
  {
    id: 11,
    phase: "development",
    type: "single-choice",
    difficulty: "hard",
    competency: "qa",
    scenario:
      "Tim beranggotakan 5 developer sedang membangun modul pelacakan pengiriman logistik secara paralel. Akhir-akhir ini, kode di branch utama sering gagal di-build karena beberapa developer langsung melakukan push ke branch main tanpa pemeriksaan.",
    question: "Kebijakan alur kerja Git dan CI/CD apa yang paling efektif untuk menghentikan masalah tersebut?",
    options: [
      {
        id: "a",
        text: "Mengunci branch main agar hanya bisa menerima Pull Request yang lulus lint, unit test otomatis, dan minimal 1 persetujuan reviewer.",
      },
      {
        id: "b",
        text: "Meminta developer saling mengirim file kode melalui grup chat sebelum diunggah ke main.",
      },
      {
        id: "c",
        text: "Menghapus seluruh unit test sementara agar proses build di branch main selalu hijau.",
      },
      {
        id: "d",
        text: "Menunjuk satu developer saja untuk mengerjakan seluruh modul logistik sendirian.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Branch protection pada main yang mewajibkan Pull Request, pemeriksaan CI/CD otomatis (lint & unit test), serta peer code review memastikan kode rusak tidak pernah masuk ke branch utama.",
    wrongExplanations: {
      b: "Berbagi file lewat chat rawan salah versi dan menghilangkan jejak riwayat perubahan Git.",
      c: "Menghapus unit test hanya menyembunyikan bug dan memperparah kualitas rilis.",
      d: "Menghentikan kolaborasi paralel memperlambat pengiriman fitur tanpa memperbaiki proses.",
    },
    hint: "Kombinasikan aturan perlindungan branch utama dengan gerbang pemeriksaan otomatis.",
  },
  {
    id: 12,
    phase: "analysis",
    type: "sata",
    difficulty: "hard",
    competency: "requirements",
    scenario:
      "Anda Business Analyst di proyek aplikasi marketplace. Pemilik produk sudah memberikan daftar fitur, tetapi proses bisnis gudang dan keluhan customer service belum dipahami. Sponsor menuntut SRS selesai minggu ini.",
    question:
      "Pilih SEMUA praktik elisitasi kebutuhan yang tepat dilakukan sebelum menyusun SRS.",
    options: [
      {
        id: "a",
        text: "Wawancara terstruktur dengan pemilik proses, observasi alur kerja, dan analisis dokumen yang ada.",
      },
      {
        id: "b",
        text: "Membuat prototipe cepat atau wireframe untuk memvalidasi pemahaman bersama pengguna.",
      },
      {
        id: "c",
        text: "Menetapkan arsitektur target lebih dulu agar sesi elisitasi lebih fokus pada solusi.",
      },
      {
        id: "d",
        text: "Menyimpan setiap kebutuhan di requirement register dengan ID, prioritas, sumber, dan status.",
      },
      {
        id: "e",
        text: "Mengandalkan satu sponsor senior sebagai sumber kebenaran utama agar keputusan cepat.",
      },
    ],
    correctOptionId: "a",
    correctOptionIds: ["a", "b", "d"],
    correctOptionRationales: {
      a: "Wawancara, observasi, dan analisis dokumen memastikan kebutuhan digali langsung dari proses nyata, bukan asumsi.",
      b: "Prototipe cepat membantu pengguna memvalidasi alur sebelum dokumen SRS dikunci.",
      d: "Requirement register menjaga keterlacakan setiap kebutuhan dari sumber hingga status persetujuannya.",
    },
    explanation:
      "Elisitasi yang sehat menggabungkan beberapa teknik (wawancara, observasi, analisis dokumen), memvalidasi pemahaman lewat prototipe, dan mendokumentasikan hasilnya secara terlacak di requirement register. Solusi teknis dan hierarki jabatan tidak boleh menggantikan pemahaman masalah.",
    wrongExplanations: {
      c: "Menetapkan arsitektur sebelum masalah dipahami adalah 'solution jumping'. Arsitektur dipilih setelah kebutuhan, batasan, dan risiko jelas.",
      e: "Satu sponsor bisa bias atau mewakili sebagian kepentingan. BA wajib cross-check dengan pengguna lain, data, dan proses nyata.",
    },
    hint: "Teknik elisitasi yang baik bersifat triangulasi: beberapa sumber, validasi pemahaman, dan dokumentasi terlacak.",
  },
  {
    id: 13,
    phase: "testing",
    type: "sata",
    difficulty: "hard",
    competency: "qa",
    scenario:
      "Tim QA rumah sakit pemerintah bersiap menjalankan User Acceptance Testing (UAT) untuk modul pendaftaran pasien. Sebelum pengguna bisnis mulai menguji, QA Lead harus memastikan kesiapan entry criteria.",
    question:
      "Pilih SEMUA kriteria masuk (entry criteria) UAT yang tepat.",
    options: [
      {
        id: "a",
        text: "Defect kritis dan mayor sudah ditutup, atau memiliki workaround yang disetujui pemilik bisnis.",
      },
      {
        id: "b",
        text: "Unit test dan integration test lulus di environment staging yang setara dengan produksi.",
      },
      {
        id: "c",
        text: "Skenario UAT, data uji, dan pengguna bisnis sudah disiapkan serta disetujui.",
      },
      {
        id: "d",
        text: "Menunda UAT sampai seluruh defect minor nol agar hasil sign-off bersih tanpa catatan.",
      },
      {
        id: "e",
        text: "Mengizinkan hotfix di server UAT asalkan setiap perubahan dicatat di tiket.",
      },
    ],
    correctOptionId: "a",
    correctOptionIds: ["a", "b", "c"],
    correctOptionRationales: {
      a: "Menutup defect pemblokir memastikan penguji bisnis tidak terhenti di tengah skenario utama.",
      b: "Lingkungan staging yang setara produksi menjamin hasil UAT mencerminkan perilaku sistem nyata.",
      c: "Kesiapan skenario, data uji, dan penguji bisnis membuat sesi UAT berjalan terarah dan terukur.",
    },
    explanation:
      "UAT baru bermakna bila lingkungannya representatif, kualitas dasar terverifikasi, dan penguji bisnis siap. Defect minor yang tidak memblokir alur kerja dapat diterima dengan persetujuan; perubahan kode saat UAT merusak validitas hasil pengujian.",
    wrongExplanations: {
      d: "Nol defect minor adalah target yang tidak realistis dan menunda UAT tanpa manfaat bisnis sebanding. Yang penting tidak ada defect pemblokir.",
      e: "Mencatat hotfix tidak menghilangkan masalah reproducibility. Kode yang berubah saat UAT dapat menginvalidasi hasil dan sign-off pengguna.",
    },
    hint: "UAT butuh environment setara produksi, kualitas pemblokir terkendali, dan penguji bisnis yang siap.",
  },
  {
    id: 14,
    phase: "analysis",
    type: "sata",
    difficulty: "hard",
    competency: "documentation",
    scenario:
      "Sebuah proyek ERP akan menandatangani requirements baseline. Auditor mempertanyakan artefak apa saja yang harus masuk ke dalam baseline agar perubahan scope dapat dikendalikan.",
    question:
      "Pilih SEMUA artefak yang lazim menjadi bagian dari requirements baseline.",
    options: [
      {
        id: "a",
        text: "SRS/SyRS dengan requirement ID, versi, dan status persetujuan.",
      },
      {
        id: "b",
        text: "Traceability matrix kebutuhan ke desain, test case, dan deliverable.",
      },
      {
        id: "c",
        text: "Daftar asumsi, batasan, dependensi, dan kriteria penerimaan yang disetujui.",
      },
      {
        id: "d",
        text: "Source code modul pembayaran yang sudah selesai sebagai bukti implementasi baseline.",
      },
      {
        id: "e",
        text: "Tangkapan layar diskusi informal sebagai konteks keputusan yang pernah dibahas.",
      },
    ],
    correctOptionId: "a",
    correctOptionIds: ["a", "b", "c"],
    correctOptionRationales: {
      a: "SRS/SyRS ber-ID dan berstatus persetujuan menjadi rujukan resmi ruang lingkup proyek.",
      b: "Traceability matrix menghubungkan setiap kebutuhan ke desain dan pengujian agar dampak perubahan mudah dilacak.",
      c: "Asumsi, batasan, dan kriteria penerimaan mencegah perbedaan tafsir saat perubahan scope diajukan.",
    },
    explanation:
      "Baseline kebutuhan adalah kumpulan artefak yang disetujui dan menjadi acuan perubahan: spesifikasi ber-ID, traceability, serta asumsi/batasan/kriteria penerimaan. Source code adalah artefak implementasi, sedangkan chat informal bukan dokumen yang disetujui.",
    wrongExplanations: {
      d: "Source code adalah hasil implementasi, bukan baseline kebutuhan. Kode berubah mengikuti baseline, bukan menjadi acuannya.",
      e: "Tangkapan layar diskusi tidak berversi, tidak terlacak, dan tidak disetujui secara formal sehingga tidak dapat menjadi baseline.",
    },
    hint: "Baseline berisi dokumen yang disetujui dan dapat dijadikan acuan perubahan, bukan artefak implementasi atau obrolan.",
  },
  {
    id: 15,
    phase: "design",
    type: "matching",
    difficulty: "hard",
    competency: "documentation",
    scenario:
      "Seorang junior analyst diminta memetakan artefak utama ke fase SDLC yang tepat. Ia masih sering tertukar antara dokumen perencanaan, analisis, desain, pengujian, dan deployment.",
    question:
      "Pasangkan setiap fase SDLC dengan artefak utamanya.",
    pairs: [
      {
        leftId: "p1",
        leftText: "Planning",
        rightId: "r1",
        rightText: "Project Charter, business case, dan studi kelayakan",
      },
      {
        leftId: "p2",
        leftText: "Analysis",
        rightId: "r2",
        rightText: "SRS/SyRS, use case, dan traceability kebutuhan",
      },
      {
        leftId: "p3",
        leftText: "Design",
        rightId: "r3",
        rightText: "ERD, arsitektur sistem, dan wireframe UI",
      },
      {
        leftId: "p4",
        leftText: "Testing",
        rightId: "r4",
        rightText: "Test plan, test case, dan defect report",
      },
      {
        leftId: "p5",
        leftText: "Deployment",
        rightId: "r5",
        rightText: "Runbook rilis, rollback plan, dan daftar environment",
      },
    ],
    correctPairs: { p1: "r1", p2: "r2", p3: "r3", p4: "r4", p5: "r5" },
    options: [
      { id: "r1", text: "Project Charter, business case, dan studi kelayakan" },
      { id: "r2", text: "SRS/SyRS, use case, dan traceability kebutuhan" },
      { id: "r3", text: "ERD, arsitektur sistem, dan wireframe UI" },
      { id: "r4", text: "Test plan, test case, dan defect report" },
      { id: "r5", text: "Runbook rilis, rollback plan, dan daftar environment" },
    ],
    correctOptionId: "r1",
    explanation:
      "Setiap fase menghasilkan artefak yang menjadi input fase berikutnya: charter dan kelayakan (Planning) -> SRS (Analysis) -> desain teknis/UI (Design) -> test plan dan defect report (Testing) -> runbook dan rollback (Deployment). Pemetaan ini menjaga traceability dari ide sampai rilis.",
    wrongExplanations: {
      p1: "Planning sering tertukar dengan Analysis. Project Charter dan studi kelayakan milik Planning; SRS milik Analysis.",
      p2: "SRS dan use case adalah hasil Analysis, bukan Design. Design menerjemahkannya menjadi ERD, arsitektur, dan wireframe.",
      p3: "ERD dan wireframe milik Design. Test plan baru dibuat saat menyiapkan Testing.",
      p4: "Test plan dan defect report milik Testing, bukan Deployment. Deployment berfokus pada rilis dan rollback.",
      p5: "Runbook dan rollback plan milik Deployment. Jangan tertukar dengan charter yang dibuat jauh di Planning.",
    },
    hint: "Ikuti alur input-output: dokumen fase sebelumnya menjadi masukan fase berikutnya.",
  },
  {
    id: 16,
    phase: "Roles & Collaboration",
    type: "matching",
    difficulty: "expert",
    competency: "pm",
    scenario:
      "Dalam proyek transformasi digital, peran sering tumpang tindih dan menyebabkan keputusan diambil oleh pihak yang salah. Manajer proyek meminta Anda memperjelas tanggung jawab utama tiap peran.",
    question:
      "Pasangkan setiap peran dengan tanggung jawab utamanya.",
    pairs: [
      {
        leftId: "p1",
        leftText: "Business Analyst (BA)",
        rightId: "r1",
        rightText: "Elisitasi kebutuhan bisnis dan penyelarasan stakeholder",
      },
      {
        leftId: "p2",
        leftText: "System Analyst (SA)",
        rightId: "r2",
        rightText: "Spesifikasi kebutuhan sistem dan desain solusi",
      },
      {
        leftId: "p3",
        leftText: "Project Manager (PM)",
        rightId: "r3",
        rightText: "Scope, jadwal, anggaran, dan manajemen risiko proyek",
      },
      {
        leftId: "p4",
        leftText: "QA Engineer",
        rightId: "r4",
        rightText: "Strategi pengujian, defect triage, dan kualitas rilis",
      },
      {
        leftId: "p5",
        leftText: "DevOps Engineer",
        rightId: "r5",
        rightText: "CI/CD, environment, deployment, dan rollback",
      },
    ],
    correctPairs: { p1: "r1", p2: "r2", p3: "r3", p4: "r4", p5: "r5" },
    options: [
      { id: "r1", text: "Elisitasi kebutuhan bisnis dan penyelarasan stakeholder" },
      { id: "r2", text: "Spesifikasi kebutuhan sistem dan desain solusi" },
      { id: "r3", text: "Scope, jadwal, anggaran, dan manajemen risiko proyek" },
      { id: "r4", text: "Strategi pengujian, defect triage, dan kualitas rilis" },
      { id: "r5", text: "CI/CD, environment, deployment, dan rollback" },
    ],
    correctOptionId: "r1",
    explanation:
      "BA berfokus pada masalah dan kebutuhan bisnis; SA menerjemahkannya menjadi spesifikasi sistem dan desain solusi; PM menjaga scope, jadwal, biaya, dan risiko; QA menjamin kualitas lewat strategi pengujian; DevOps menjamin rilis dan operasi yang andal.",
    wrongExplanations: {
      p1: "BA bukan PM. BA mengelola kebutuhan dan stakeholder bisnis, sedangkan PM mengelola scope, jadwal, dan anggaran.",
      p2: "SA bukan developer. SA merancang solusi dan spesifikasi sistem, lalu developer mengimplementasikannya.",
      p3: "PM tidak menetapkan strategi pengujian. PM memastikan proyek selesai tepat waktu, biaya, dan lingkup.",
      p4: "QA bukan DevOps. QA merancang pengujian dan menilai kualitas; DevOps mengurus pipeline dan rilis.",
      p5: "DevOps bukan QA. DevOps fokus pada otomasi rilis dan operasional, bukan penilaian kualitas fungsional.",
    },
    hint: "Pisahkan 'apa yang dibangun' (BA/SA), 'kapan dan berapa' (PM), 'apakah layak' (QA), dan 'bagaimana dirilis' (DevOps).",
  },
  {
    id: 17,
    phase: "design",
    type: "single-choice",
    difficulty: "expert",
    competency: "design",
    scenario:
      "Sebuah universitas ingin membangun sistem akademik terpadu. Tim hanya 5 developer, anggaran terbatas, batas domain masih kabur, dan target rilis 9 bulan. Konsultan menyarankan microservices penuh sejak hari pertama.",
    question:
      "Rekomendasi arsitektur paling tepat untuk kondisi ini adalah...",
    options: [
      {
        id: "a",
        text: "Modular monolith dulu dengan batas modul yang jelas, lalu pecah layanan hanya bila ada kebutuhan nyata.",
      },
      {
        id: "b",
        text: "Microservices penuh sejak awal agar setiap modul akademik bisa diskalakan dan dideploy independen.",
      },
      {
        id: "c",
        text: "Serverless untuk seluruh sistem agar biaya mengikuti pemakaian dan tim tidak mengelola infrastruktur.",
      },
      {
        id: "d",
        text: "Adopsi arsitektur event-driven seperti perusahaan besar karena sudah terbukti skalabel.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Dengan tim kecil, domain yang belum stabil, dan waktu terbatas, modular monolith memberi kecepatan awal sambil menjaga batas domain tetap rapi. Microservices menambah kompleksitas operasional (deployment, observability, jaringan, konsistensi data) yang belum sepadan sebelum batas domain terbukti.",
    wrongExplanations: {
      b: "Microservices prematur menambah deployment, observability, konsistensi data, dan beban operasional tim kecil. Manfaat skalabilitasnya belum nyata saat batas domain masih kabur.",
      c: "Serverless bukan solusi universal; cold start, batasan runtime, dan kompleksitas observability bisa menjadi masalah untuk proses akademik yang transaksional.",
      d: "Meniru arsitektur perusahaan besar tanpa mempertimbangkan kapasitas tim, domain, dan anggaran adalah resep over-engineering.",
    },
    hint: "Pertimbangkan kapasitas tim, kematangan domain, dan biaya operasional, bukan tren arsitektur.",
  },
  {
    id: 18,
    phase: "deployment",
    type: "single-choice",
    difficulty: "expert",
    competency: "design",
    scenario:
      "Layanan dompet pembayaran transportasi publik melayani 200.000 pengguna harian dan akan merilis pembaruan skema basis data serta API baru tanpa boleh mengalami waktu henti (zero-downtime).",
    question:
      "Kombinasi arsitektur rilis mana yang paling aman untuk meminimalkan risiko kegagalan di produksi?",
    options: [
      {
        id: "a",
        text: "Mematikan server selama 2 jam di siang hari agar migrasi basis data selesai sekaligus.",
      },
      {
        id: "b",
        text: "Mengubah skema basis data secara destruktif sebelum kode aplikasi baru diaktifkan.",
      },
      {
        id: "c",
        text: "Menerapkan migrasi backward-compatible (expand-contract) disertai Canary/Blue-Green Deployment dan rollback otomatis.",
      },
      {
        id: "d",
        text: "Menyalin kode baru langsung ke server produksi tanpa tahap staging untuk memangkas waktu.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Rilis zero-downtime membutuhkan keselarasan desain basis data dan strategi deployment: pola expand-contract menjaga skema lama dan baru tetap kompatibel selama transisi, sementara Canary atau Blue-Green memungkinkan pemulihan instan jika metrik galat meningkat.",
    wrongExplanations: {
      a: "Mematikan layanan 2 jam di jam sibuk melanggar target zero-downtime dan mengganggu transaksi pengguna.",
      b: "Perubahan destruktif sebelum aplikasi baru aktif akan membuat versi aplikasi yang sedang berjalan langsung gagal.",
      d: "Melewati staging dan mekanisme rollback memperbesar risiko gangguan fatal di produksi.",
    },
    hint: "Pisahkan jenis data dan dasar regulasinya; cari kebijakan berlapis, bukan pemenang tunggal.",
  },
  {
    id: 19,
    phase: "testing",
    type: "single-choice",
    difficulty: "expert",
    competency: "qa",
    scenario:
      "Dua hari sebelum rilis aplikasi pembayaran, tim QA hanya punya kapasitas untuk menguji sebagian fitur. Manajer meminta Anda menentukan prioritas pengujian.",
    question:
      "Pendekatan pengujian paling tepat adalah...",
    options: [
      {
        id: "a",
        text: "Membagi waktu rata ke semua fitur agar tidak ada area yang terlewat.",
      },
      {
        id: "b",
        text: "Risk-based testing: dahulukan alur bisnis kritis, integrasi pembayaran, dan area yang sering berubah; otomatisasi regresi berisiko tinggi.",
      },
      {
        id: "c",
        text: "Menguji hanya fitur baru karena area lama sudah stabil dan regression suite memakan waktu.",
      },
      {
        id: "d",
        text: "Meminta pengguna menentukan prioritas karena mereka paling memahami alur bisnis.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Dengan waktu terbatas, pengujian harus difokuskan pada risiko tertinggi: dampak bisnis, kemungkinan gagal, dan area yang berubah. Risk-based testing memaksimalkan perlindungan terhadap kegagalan paling merugikan, dibantu regresi otomatis untuk area berisiko.",
    wrongExplanations: {
      a: "Pembagian rata mengabaikan perbedaan dampak: bug di alur pembayaran jauh lebih berbahaya daripada bug kosmetik.",
      c: "Fitur lama bisa rusak akibat perubahan baru (regresi). Tanpa pengujian regresi, rilis berisiko merusak alur yang sudah berjalan.",
      d: "Masukan pengguna berguna, tetapi prioritas risiko teknis harus dipimpin QA dengan data dampak dan kemungkinan gagal.",
    },
    hint: "Prioritas = dampak bisnis × kemungkinan gagal, bukan pemerataan atau kebaruan fitur.",
  },
  {
    id: 20,
    phase: "maintenance",
    type: "single-choice",
    difficulty: "expert",
    competency: "documentation",
    scenario:
      "Audit internal menemukan bahwa sebuah requirement kritis tidak dapat dilacak ke desain, kode, maupun test case. Tim mengusulkan beberapa perbaikan dokumentasi.",
    question:
      "Praktik dokumentasi paling tepat untuk mencegah masalah ini terulang adalah...",
    options: [
      {
        id: "a",
        text: "Membuat dokumen ringkas baru tanpa ID agar tim cepat bergerak dan temuan audit segera tertutup.",
      },
      {
        id: "b",
        text: "Mengarsipkan keputusan penting di chat tim agar konteksnya tetap dekat dengan developer.",
      },
      {
        id: "c",
        text: "Menerapkan requirement ID, traceability matrix end-to-end, version control, dan change log yang ditinjau berkala.",
      },
      {
        id: "d",
        text: "Mengarsipkan requirement yang sulit dilacak sebagai 'tidak relevan' agar audit bersih.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Traceability end-to-end memungkinkan setiap kebutuhan dilacak ke desain, kode, dan pengujian, serta mendukung impact analysis saat perubahan. Version control dan change log menjaga riwayat keputusan tetap dapat diaudit.",
    wrongExplanations: {
      a: "Dokumen tanpa ID memperparah masalah pelacakan karena tidak dapat direferensikan secara konsisten ke desain, kode, dan test.",
      b: "Chat bukan sistem rekam resmi; keputusan mudah hilang, tidak berversi, dan sulit diaudit.",
      d: "Mengarsipkan requirement yang sulit dilacak menyembunyikan masalah dan berisiko menghilangkan kebutuhan penting.",
    },
    hint: "Cari praktik yang menghubungkan kebutuhan ke seluruh artefak dan menyimpan riwayat perubahannya.",
  },
];

/** Kunci jawaban ternormalisasi untuk semua tipe soal. */
export function getCorrectOptionIds(question: QuizQuestion): string[] {
  if (question.type === "sata") {
    return question.correctOptionIds ?? [question.correctOptionId];
  }
  if (question.type === "matching") {
    return question.correctPairs ? Object.values(question.correctPairs) : [];
  }
  return [question.correctOptionId];
}

export interface QuizAnswerInput {
  optionIds: string[];
  pairs: Record<string, string>;
}

/**
 * Evaluasi jawaban dengan kebijakan eksak (bukan skor parsial):
 * - single-choice: tepat satu opsi dan sama dengan kunci.
 * - SATA: himpunan opsi yang dipilih harus persis sama dengan himpunan kunci
 *   (tidak boleh kurang, tidak boleh lebih).
 * - matching: seluruh `leftId` harus dipasangkan tepat ke `rightId` kunci.
 */
export function evaluateQuizAnswer(
  question: QuizQuestion,
  answer: QuizAnswerInput,
): boolean {
  if (question.type === "sata") {
    const correct = new Set(question.correctOptionIds ?? [question.correctOptionId]);
    const selected = new Set(answer.optionIds);
    if (selected.size !== correct.size) return false;
    for (const id of correct) {
      if (!selected.has(id)) return false;
    }
    return true;
  }

  if (question.type === "matching") {
    const correctPairs = question.correctPairs ?? {};
    const leftIds = question.pairs?.map((pair) => pair.leftId) ?? Object.keys(correctPairs);
    if (leftIds.length === 0) return false;
    return leftIds.every((leftId) => answer.pairs[leftId] === correctPairs[leftId]);
  }

  return answer.optionIds.length === 1 && answer.optionIds[0] === question.correctOptionId;
}
