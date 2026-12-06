import { learningOutcomesByPhase, practiceByPhase } from "./learningOutcomes";
import { glossaryByPhase } from "./glossary";

export type SdlcPhaseId =
  | "planning"
  | "analysis"
  | "design"
  | "development"
  | "testing"
  | "deployment"
  | "maintenance";

export interface SdlcArtifact {
  inputs: string[];
  outputs: string[];
}

export interface SdlcCaseStudy {
  projectName: string;
  domainTag?: string;
  executiveSummary: string;
  description: string;
  highlight: string;
}

export interface SdlcPhaseTheme {
  accent: string;
  bg: string;
  border: string;
  // Warna solid (bg-*-900) untuk elemen aksen kecil; sebelumnya diturunkan
  // rapuh via tag.split(" ")[0] di komponen.
  solid: string;
  tag: string;
}

export interface SdlcPhase {
  id: SdlcPhaseId;
  number: number;
  name: string;
  nameId: string;
  icon: string;
  theme: SdlcPhaseTheme;
  objective: string;
  roles: { title: string; description: string }[];
  artifacts: SdlcArtifact;
  caseStudy: SdlcCaseStudy;
  keyActivities: string[];
  learningOutcomes: string[];
  glossary: { term: string; definition: string }[];
  practice: { prompt: string; expectedAnswer: string };
}

export const sdlcPhases: SdlcPhase[] = [
  {
    id: "planning",
    number: 1,
    name: "Planning",
    nameId: "Perencanaan & Studi Kelayakan Bisnis",
    icon: "ClipboardList",
    theme: {
      accent: "text-violet-700",
      bg: "bg-violet-50",
      border: "border-violet-900",
      solid: "bg-violet-900",
      tag: "bg-violet-900 text-violet-100",
    },
    objective:
      "Mendefinisikan ruang lingkup proyek, menilai kelayakan teknis, operasional, dan finansial, serta membentuk fondasi manajemen proyek yang solid sebelum pengembangan dimulai.",
    roles: [
      {
        title: "Project Manager (PM)",
        description:
          "Menyusun Project Charter, mengelola timeline Gantt Chart, dan mengalokasikan sumber daya tim.",
      },
      {
        title: "Business Analyst (BA)",
        description:
          "Melakukan preliminary requirements gathering dan mendokumentasikan Business Case untuk stakeholders.",
      },
      {
        title: "System Analyst (SA)",
        description:
          "Menilai kelayakan teknis infrastruktur dan memperkirakan estimasi biaya pengembangan sistem.",
      },
    ],
    artifacts: {
      inputs: [
        "Business Problem Statement",
        "Visi & Misi Organisasi",
        "Anggaran Awal (Budget Proposal)",
        "Data Kompetitor & Pasar",
      ],
      outputs: [
        "Project Charter",
        "Feasibility Study Report (Studi Kelayakan)",
        "Project Management Plan",
        "Work Breakdown Structure (WBS)",
        "Gantt Chart / Timeline",
        "Risk Register Awal",
      ],
    },
    keyActivities: [
      "Identifikasi masalah & peluang bisnis",
      "Analisis kelayakan (TELOS Framework)",
      "Pembentukan tim proyek & RACI Matrix",
      "Estimasi biaya & durasi proyek",
      "Penetapan KPI & success criteria",
    ],
    caseStudy: {
      projectName: "Sistem Informasi Rumah Sakit SIMRS di RSU Medika Nusantara",
      domainTag: "Healthcare",
      executiveSummary:
        "RSU Medika Nusantara memulai inisiatif SIMRS untuk menekan waktu tunggu rawat jalan yang mencapai 95 menit. Melalui wawancara stakeholder, Business Case, dan studi kelayakan TELOS, tim menyetujui proyek senilai Rp4,8 miliar dengan ROI positif dalam 18 bulan. Fase ditutup dengan Project Charter, Risk Register, dan Gantt Chart 12 bulan yang disetujui steering committee.",
      description:
        "RSU Medika Nusantara, rumah sakit swasta dengan 250 tempat tidur dan 1.200 kunjungan rawat jalan per hari, menghadapi antrian poli yang membeludak pada jam sibuk. Direktur menugaskan Project Manager dan Business Analyst menyusun inisiatif SIMRS sebelum anggaran tahunan dikunci. Fase Planning dimulai dengan mendefinisikan business problem: waktu tunggu rata-rata 95 menit, keluhan pasien meningkat 30% dalam enam bulan, dan pencatatan rekam medis masih terfragmentasi antara pendaftaran, poli, farmasi, dan kasir. BA mewawancarai direktur, kepala poli, petugas pendaftaran, serta perwakilan pasien untuk memetakan pain point dan harapan bisnis. Temuan dituangkan ke dalam Business Case yang membandingkan tiga opsi: memperbaiki proses manual, membeli produk pihak ketiga, atau membangun SIMRS terintegrasi. Tim kemudian menjalankan studi kelayakan TELOS. Dari sisi teknis, infrastruktur jaringan dan server dinilai memadai setelah penambahan dua node; dari sisi ekonomi, proyek membutuhkan investasi Rp4,8 miliar dengan proyeksi penghematan operasional dan peningkatan kapasitas layanan yang menghasilkan ROI positif dalam 18 bulan; dari sisi operasional, kesiapan staf dan regulasi rekam medis elektronik diverifikasi bersama komite medis. Project Charter disusun memuat ruang lingkup, milestone, RACI Matrix, Risk Register awal, serta KPI berupa penurunan waktu tunggu 40% dan kepatuhan dokumentasi 98%. Gantt Chart 12 bulan disepakati, termasuk gate persetujuan di akhir setiap fase. Fase ini ditutup dengan rapat steering committee yang menyetujui go decision, menetapkan sponsor eksekutif, dan mengunci anggaran tahap awal, sehingga tim memiliki mandat jelas sebelum masuk ke analisis kebutuhan.",
      highlight:
        "Output kunci: Project Charter yang disetujui Direktur RS, Studi Kelayakan menunjukkan ROI positif dalam 18 bulan.",
    },
    learningOutcomes: learningOutcomesByPhase.planning,
    glossary: glossaryByPhase.planning,
    practice: practiceByPhase.planning,
  },
  {
    id: "analysis",
    number: 2,
    name: "Analysis",
    nameId: "Analisis Kebutuhan Sistem & Pemodelan",
    icon: "Search",
    theme: {
      accent: "text-sky-700",
      bg: "bg-sky-50",
      border: "border-sky-900",
      solid: "bg-sky-900",
      tag: "bg-sky-900 text-sky-100",
    },
    objective:
      "Menggali, mendokumentasikan, dan memodelkan kebutuhan fungsional & non-fungsional sistem secara komprehensif melalui teknik elicitasi kebutuhan yang terstruktur.",
    roles: [
      {
        title: "Business Analyst (BA)",
        description:
          "Memimpin sesi wawancara, FGD, dan observasi lapangan untuk mengumpulkan kebutuhan bisnis dari semua stakeholder.",
      },
      {
        title: "System Analyst (SA)",
        description:
          "Menerjemahkan kebutuhan bisnis menjadi spesifikasi teknis: menyusun SRS, membuat DFD & Use Case Diagram.",
      },
      {
        title: "Product Owner (PO)",
        description:
          "Memprioritasikan backlog kebutuhan dan memvalidasi bahwa requirements sesuai nilai bisnis yang diharapkan.",
      },
    ],
    artifacts: {
      inputs: [
        "Project Charter (dari fase Planning)",
        "Hasil Wawancara Stakeholder",
        "Dokumen Proses Bisnis As-Is",
        "Regulasi & Standar yang Berlaku",
      ],
      outputs: [
        "Software Requirements Specification (SRS)",
        "Data Flow Diagram (DFD) Level 0, 1, 2",
        "Use Case Diagram & Use Case Specification",
        "Business Process Model (BPMN)",
        "User Stories & Acceptance Criteria",
        "Prototype Kertas (Paper Prototype)",
      ],
    },
    keyActivities: [
      "Elicitasi kebutuhan (wawancara, kuesioner, observasi)",
      "Pemodelan proses bisnis (As-Is vs To-Be)",
      "Pembuatan Use Case & Activity Diagram",
      "Validasi requirements bersama stakeholder",
      "Prioritisasi kebutuhan (MoSCoW Method)",
    ],
    caseStudy: {
      projectName: "Sistem E-Kampus Universitas Digital Nusantara",
      domainTag: "EdTech",
      executiveSummary:
        "Universitas Digital Nusantara membutuhkan integrasi lima sistem akademik yang masih terpisah. System Analyst memimpin elicitasi dan pemodelan proses, menghasilkan 47 use case yang tervalidasi, termasuk dua kebutuhan tersembunyi terkait keuangan dan presensi. Deliverable utamanya adalah SRS 60 halaman, DFD Level 0 sampai 2, dan Use Case Specification yang menjadi baseline pengembangan.",
      description:
        "Universitas Digital Nusantara memiliki 18.000 mahasiswa aktif dan mengelola layanan akademik melalui lima sistem terpisah: portal mahasiswa, presensi, keuangan, perpustakaan, dan penjadwalan. Silo data ini menyebabkan mahasiswa harus mengisi informasi berulang, nilai sering terlambat dipublikasikan, dan bagian akademik menghabiskan banyak waktu merekonsiliasi data manual. Fase Analysis dijalankan untuk menerjemahkan kebutuhan tersebut menjadi spesifikasi yang dapat diuji. System Analyst memimpin serangkaian sesi elicitasi: wawancara terstruktur dengan Kepala BAAK, 12 dosen, dan 20 mahasiswa; observasi alur layanan di loket akademik; serta workshop bersama unit keuangan dan perpustakaan. Tim memetakan proses bisnis As-Is menggunakan BPMN, lalu menyusun To-Be yang menghilangkan input ganda dan menambahkan validasi otomatis. Dari 63 kebutuhan awal, tim memvalidasi dan memprioritaskan menggunakan MoSCoW, menghasilkan 47 use case pada modul akademik. Dua kebutuhan tersembunyi muncul saat validasi: integrasi pembayaran kuliah dengan status registrasi mata kuliah, serta sinkronisasi data presensi untuk syarat mengikuti ujian. Keduanya tidak disebutkan pada brief awal namun berdampak besar pada arsitektur. Setiap kebutuhan diberi ID unik, aktor, prekondisi, alur utama, alur alternatif, dan acceptance criteria yang dapat diuji. Hasilnya didokumentasikan dalam SRS 60 halaman, DFD Level 0 sampai 2 untuk lima subsistem, Use Case Specification lengkap, dan paper prototype untuk alur registrasi. SRS direview bersama Product Owner dan sponsor, kemudian ditandatangani sebagai baseline. Dengan baseline ini, perubahan kebutuhan setelah fase berjalan harus melalui change request, sehingga tim desain dan developer bekerja dari sumber kebenaran yang sama.",
      highlight:
        "Output kunci: SRS setebal 60 halaman, DFD Level 1 & 2 untuk 5 subsistem, 47 Use Case Specification lengkap.",
    },
    learningOutcomes: learningOutcomesByPhase.analysis,
    glossary: glossaryByPhase.analysis,
    practice: practiceByPhase.analysis,
  },
  {
    id: "design",
    number: 3,
    name: "Design",
    nameId: "Perancangan UI/UX, Basis Data, & Arsitektur Sistem",
    icon: "Palette",
    theme: {
      accent: "text-cyan-700",
      bg: "bg-cyan-50",
      border: "border-cyan-900",
      solid: "bg-cyan-900",
      tag: "bg-cyan-900 text-cyan-100",
    },
    objective:
      "Merancang blueprint lengkap sistem meliputi arsitektur teknis, desain antarmuka pengguna (UI/UX), struktur basis data, dan spesifikasi integrasi komponen sebelum coding dimulai.",
    roles: [
      {
        title: "System Analyst / Solution Architect",
        description:
          "Merancang arsitektur sistem (Monolith/Microservices), memilih tech stack, dan menyusun System Design Document.",
      },
      {
        title: "UI/UX Designer",
        description:
          "Membuat wireframe, mockup Figma, dan prototype interaktif sesuai standar usability dan aksesibilitas.",
      },
      {
        title: "Database Administrator (DBA)",
        description:
          "Merancang Entity Relationship Diagram (ERD), normalisasi tabel, dan strategi indexing basis data.",
      },
    ],
    artifacts: {
      inputs: [
        "SRS (dari fase Analysis)",
        "Use Case Diagram & Spesifikasi",
        "Paper Prototype",
        "Standar UI Organisasi (Design System)",
      ],
      outputs: [
        "System Design Document (SDD)",
        "Entity Relationship Diagram (ERD) / Class Diagram",
        "Sequence Diagram & Collaboration Diagram",
        "Wireframe & Mockup UI (Figma/Adobe XD)",
        "Database Schema & Data Dictionary",
        "API Specification Document (OpenAPI/Swagger)",
        "Deployment Architecture Diagram",
      ],
    },
    keyActivities: [
      "Pemilihan arsitektur sistem & tech stack",
      "Desain ERD & normalisasi database (1NF, 2NF, 3NF)",
      "Pembuatan Sequence & Collaboration Diagram",
      "Desain UI mockup & prototype Figma",
      "Penetapan standar coding & naming convention",
    ],
    caseStudy: {
      projectName: "Platform Belanja Online UMKM Pasar Digital Lokal",
      domainTag: "E-Commerce UMKM",
      executiveSummary:
        "Pasar Digital Lokal ingin menyatukan 1.200 pedagang UMKM dalam satu platform belanja daring. Tim desain memilih modular monolith, merancang ERD 32 entitas ternormalisasi 3NF, dan membangun design system dengan 80 layar mockup yang diuji ke pengguna. Hasilnya adalah SDD, API Specification, dan blueprint database siap coding untuk 100.000+ transaksi harian.",
      description:
        "Pasar Digital Lokal adalah inisiatif koperasi UMKM yang ingin menyatukan 1.200 pedagang ke dalam satu platform belanja daring. Sebelumnya, transaksi dicatat manual melalui buku dan pesan singkat, sehingga stok tidak akurat dan rekap penjualan memakan waktu berhari-hari. Setelah kebutuhan dianalisis, tim Design menyusun blueprint teknis yang menjadi acuan implementasi. Solution Architect memilih arsitektur modular monolith untuk fase awal agar biaya operasional terkendali, dengan pemisahan domain katalog, pesanan, pembayaran, dan pengiriman yang siap diekstrak menjadi layanan mandiri ketika trafik meningkat. Keputusan ini didokumentasikan dalam System Design Document bersama diagram deployment, strategi caching, dan rencana skalabilitas. Database Administrator merancang ERD 32 entitas yang mendukung multi-vendor, varian produk, serta riwayat harga. Normalisasi diterapkan hingga 3NF untuk menghilangkan redundansi, sementara tabel transaksi besar dipartisi berdasarkan bulan untuk mengantisipasi lebih dari 100.000 transaksi per hari. Indeks komposit disiapkan pada kolom pencarian dan status pesanan. Tim UI/UX membangun design system berisi tipografi, palet warna, komponen formulir, dan pola navigasi yang konsisten. Sebanyak 80 layar mockup dibuat di Figma, mencakup alur penjual, pembeli, dan admin, lalu diuji melalui usability testing dengan delapan pengguna. Temuan utama adalah kerumitan unggah produk, yang kemudian disederhanakan menjadi tiga langkah. API Specification ditulis dengan OpenAPI untuk setiap endpoint, memuat skema request, response, kode error, dan aturan autentikasi. Design review bersama developer menutup fase ini dengan checklist kesiapan coding, sehingga implementasi tidak lagi menebak keputusan arsitektur.",
      highlight:
        "Output kunci: SDD 120 halaman, ERD 32 entitas, Figma prototype 80 screen dengan design system lengkap.",
    },
    learningOutcomes: learningOutcomesByPhase.design,
    glossary: glossaryByPhase.design,
    practice: practiceByPhase.design,
  },
  {
    id: "development",
    number: 4,
    name: "Development",
    nameId: "Implementasi, Coding, & Version Control",
    icon: "Code2",
    theme: {
      accent: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-900",
      solid: "bg-emerald-900",
      tag: "bg-emerald-900 text-emerald-100",
    },
    objective:
      "Mengimplementasikan seluruh rancangan menjadi kode program yang berfungsi menggunakan standar coding yang telah ditetapkan, dikelola dengan version control, dan diintegrasikan secara berkelanjutan.",
    roles: [
      {
        title: "Software Developer / Programmer",
        description:
          "Mengimplementasikan fitur berdasarkan SRS & SDD, menulis unit test, dan melakukan code review antar anggota tim.",
      },
      {
        title: "System Analyst (SA)",
        description:
          "Memastikan implementasi sesuai spesifikasi, menjawab pertanyaan teknis developer, dan mengelola perubahan kebutuhan.",
      },
      {
        title: "DevOps Engineer",
        description:
          "Menyiapkan CI/CD pipeline, mengelola environment (dev/staging/production), dan memantau kualitas kode otomatis.",
      },
    ],
    artifacts: {
      inputs: [
        "System Design Document (SDD)",
        "Database Schema",
        "API Specification",
        "Wireframe & Mockup UI",
        "Coding Standard Guidelines",
      ],
      outputs: [
        "Source Code (Repository Git/GitHub/GitLab)",
        "Unit Test & Integration Test Code",
        "Build Artifact (Docker Image / APK / JAR)",
        "Technical Documentation (Javadoc/JSDoc)",
        "Sprint Review Demo",
        "Release Notes Draft",
      ],
    },
    keyActivities: [
      "Setup Git repository & branching strategy (Git Flow)",
      "Implementasi frontend & backend sesuai SDD",
      "Penulisan unit test (coverage ≥ 80%)",
      "Code review & peer programming",
      "Integrasi CI/CD pipeline otomatis",
    ],
    caseStudy: {
      projectName: "Aplikasi Presensi Digital Dinas Pendidikan Kota",
      domainTag: "GovTech",
      executiveSummary:
        "Dinas Pendidikan Kota membutuhkan sistem presensi guru terintegrasi untuk 340 sekolah. Tim enam developer menerapkan Git Flow, code review berlapis, dan CI/CD otomatis untuk menjaga kualitas setiap perubahan. Setelah empat sprint, aplikasi mencapai 1.200+ commit, cakupan unit test 85%, dan release candidate yang siap diuji.",
      description:
        "Dinas Pendidikan Kota mengelola 340 sekolah negeri dan membutuhkan sistem presensi guru yang terintegrasi dengan payroll serta rekap kehadiran bulanan. Setelah desain disetujui, tim berisi enam developer, satu System Analyst, dan satu DevOps Engineer mulai mengimplementasikan aplikasi web dan mobile. Pekerjaan dipecah menjadi sprint dua minggu dengan backlog yang diturunkan langsung dari SRS dan SDD. Setiap fitur dikerjakan pada feature branch yang bercabang dari develop, dengan commit kecil dan pesan yang menjelaskan konteks perubahan. Sebelum merge, setiap pull request wajib melewati code review minimal dua reviewer, serta pipeline GitHub Actions yang menjalankan lint, unit test, dan build. Aturan ini menjaga branch utama tetap stabil dan mengurangi regresi antarfitur. Developer menulis unit test untuk logika inti seperti perhitungan keterlambatan, validasi radius lokasi, dan rekap jam mengajar, dengan target cakupan minimal 80%. Integration test memverifikasi interaksi dengan layanan kepegawaian dan modul penggajian. DevOps menyiapkan tiga environment terpisah, yaitu development, staging, dan production, menggunakan container Docker agar konfigurasi konsisten. Setiap build menghasilkan image yang diberi tag versi dan disimpan di registry. System Analyst menjadi penghubung ketika muncul pertanyaan implementasi atau permintaan perubahan kecil, dan memastikan setiap penyimpangan dari spesifikasi dicatat. Pada akhir sprint, tim melakukan demo kepada Product Owner dan perwakilan dinas, lalu menerima umpan balik yang masuk ke backlog berikutnya. Setelah empat sprint, aplikasi memiliki 1.200 lebih commit terstruktur, cakupan unit test 85%, dan pipeline CI/CD yang berjalan otomatis. Fase ini ditutup dengan release candidate yang siap masuk pengujian menyeluruh.",
      highlight:
        "Output kunci: 1.200+ commit terstruktur, unit test coverage 85%, CI/CD pipeline fully automated.",
    },
    learningOutcomes: learningOutcomesByPhase.development,
    glossary: glossaryByPhase.development,
    practice: practiceByPhase.development,
  },
  {
    id: "testing",
    number: 5,
    name: "Testing",
    nameId: "Pengujian Blackbox, Whitebox, & UAT",
    icon: "TestTube2",
    theme: {
      accent: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-900",
      solid: "bg-amber-900",
      tag: "bg-amber-900 text-amber-100",
    },
    objective:
      "Memastikan sistem bebas dari defect, memenuhi semua acceptance criteria dari SRS, dan diterima oleh pengguna akhir melalui serangkaian pengujian sistematis dan terstruktur.",
    roles: [
      {
        title: "QA Engineer / Software Tester",
        description:
          "Menyusun Test Plan, Test Case, dan menjalankan Blackbox Testing (functional) serta Whitebox Testing (structural/code coverage).",
      },
      {
        title: "Business Analyst (BA)",
        description:
          "Menyusun skenario User Acceptance Testing (UAT) berdasarkan use case dan memimpin sesi UAT bersama klien.",
      },
      {
        title: "End User / Stakeholder",
        description:
          "Berpartisipasi aktif dalam UAT untuk memvalidasi bahwa sistem sesuai kebutuhan operasional bisnis nyata.",
      },
    ],
    artifacts: {
      inputs: [
        "SRS & Use Case Specification",
        "Source Code & Build Artifact",
        "Test Plan Draft & Acceptance Criteria",
        "Database Schema",
      ],
      outputs: [
        "Test Plan Document",
        "Test Case Specification (per Use Case)",
        "Bug Report & Defect Log",
        "Test Summary Report",
        "UAT Sign-off Document",
        "Performance Test Report",
      ],
    },
    keyActivities: [
      "Penyusunan Test Plan & Test Case dari Use Case",
      "Blackbox Testing: Equivalence Partitioning & BVA",
      "Regression Testing setelah bug fixing",
      "Performance & Load Testing",
      "Pelaksanaan UAT & pengumpulan sign-off klien",
    ],
    caseStudy: {
      projectName: "Sistem Informasi Perpustakaan Universitas Regional",
      domainTag: "Education",
      executiveSummary:
        "Sistem Perpustakaan Universitas Regional harus terbukti memenuhi seluruh acceptance criteria sebelum dirilis. QA menyusun 185 test case dari 28 use case dan menemukan 23 bug kritis, termasuk kesalahan kalkulasi denda dan konflik reservasi. Setelah perbaikan, regression test, performance test, dan dua iterasi UAT, sistem memperoleh sign-off dengan nol bug kritis tersisa.",
      description:
        "Sistem Informasi Perpustakaan Universitas Regional melayani 25.000 mahasiswa dan menyimpan lebih dari 400.000 judul koleksi. Setelah pengembangan selesai, QA Engineer menyusun Test Plan yang memetakan setiap acceptance criteria pada SRS ke satu atau lebih skenario uji. Dari 28 use case, tim menurunkan 185 test case yang mencakup peminjaman, pengembalian, perpanjangan, denda, reservasi, dan pencarian katalog. Teknik Equivalence Partitioning dan Boundary Value Analysis digunakan untuk menguji input tanggal, jumlah pinjaman, serta nominal denda, sehingga kombinasi valid dan tidak valid terwakili tanpa menguji setiap nilai. Blackbox testing menemukan 23 bug kritis, termasuk kesalahan kalkulasi denda keterlambatan yang membuat tagihan mahasiswa terlalu besar, serta kegagalan reservasi ketika dua pengguna memilih buku yang sama pada waktu hampir bersamaan. Setiap temuan dicatat dalam defect log dengan langkah reproduksi, tingkat keparahan, prioritas, dan bukti tangkapan layar. Developer memperbaiki bug, lalu QA menjalankan regression testing untuk memastikan perbaikan tidak merusak fitur lain. Selain pengujian fungsional, tim melakukan performance testing dengan 500 pengguna simultan dan menemukan query katalog yang lambat pada pencarian kata kunci umum. Query dioptimalkan dan diuji ulang hingga waktu respons di bawah dua detik. Tahap akhir adalah User Acceptance Testing yang dilaksanakan dua iterasi bersama 15 staf perpustakaan. Staf mencoba skenario nyata, memberikan masukan tentang label tombol dan alur kerja, lalu menandatangani berita acara. Setelah seluruh bug kritis tertutup dan Test Summary Report disetujui, sistem dinyatakan layak dilanjutkan ke deployment.",
      highlight:
        "Output kunci: 185 test case, 0 bug kritis tersisa sebelum UAT sign-off, Test Summary Report disetujui stakeholder.",
    },
    learningOutcomes: learningOutcomesByPhase.testing,
    glossary: glossaryByPhase.testing,
    practice: practiceByPhase.testing,
  },
  {
    id: "deployment",
    number: 6,
    name: "Deployment",
    nameId: "Rilis Produksi, Staging, & CI/CD Pipeline",
    icon: "Rocket",
    theme: {
      accent: "text-orange-700",
      bg: "bg-orange-50",
      border: "border-orange-900",
      solid: "bg-orange-900",
      tag: "bg-orange-900 text-orange-100",
    },
    objective:
      "Merilis sistem yang telah lulus pengujian ke lingkungan produksi secara aman, terkelola, dan terdokumentasi dengan baik, termasuk pelatihan pengguna dan pengalihan data legacy.",
    roles: [
      {
        title: "DevOps / System Administrator",
        description:
          "Mengeksekusi deployment plan, mengelola server produksi, konfigurasi load balancer, dan memantau stabilitas sistem pasca-rilis.",
      },
      {
        title: "System Analyst (SA)",
        description:
          "Menyiapkan Deployment Checklist, mengkoordinasikan migrasi data, dan memastikan rollback plan tersedia.",
      },
      {
        title: "Business Analyst (BA)",
        description:
          "Mengorganisir pelatihan (training) end user dan menyiapkan user manual serta help documentation.",
      },
    ],
    artifacts: {
      inputs: [
        "UAT Sign-off Document",
        "Build Artifact Final (Tested)",
        "Database Migration Script",
        "Deployment Plan & Rollback Plan",
      ],
      outputs: [
        "Deployment Checklist (Executed)",
        "Production Release Notes",
        "Data Migration Report",
        "User Manual & Training Material",
        "System Monitoring Dashboard Setup",
        "Post-Deployment Verification Report",
      ],
    },
    keyActivities: [
      "Eksekusi Deployment Plan di lingkungan produksi",
      "Migrasi data dari sistem lama (legacy migration)",
      "Smoke testing & sanity check pasca-deployment",
      "Pelatihan end user & distribusi user manual",
      "Aktivasi monitoring & alerting system",
    ],
    caseStudy: {
      projectName: "Portal Layanan Publik Pemerintah Kabupaten X",
      domainTag: "GovTech",
      executiveSummary:
        "Portal Layanan Publik Kabupaten X dirilis tanpa downtime melalui jendela rilis dini hari dan checklist deployment yang ketat. Tim memigrasikan 85.000 arsip lama, menjalankan smoke test, serta menyiapkan rollback plan sebelum mengalihkan trafik. Pasca-rilis, 120 staf dilatih dan monitoring aktif memastikan layanan stabil.",
      description:
        "Portal Layanan Publik Pemerintah Kabupaten X menggantikan proses pengajuan izin yang sebelumnya dilakukan melalui loket dan formulir kertas. Sistem harus tersedia bagi 120 staf kelurahan dan masyarakat luas tanpa mengganggu layanan yang sedang berjalan. Fase Deployment dimulai dengan menyusun Deployment Plan dan Rollback Plan. DevOps memilih jendela rilis Sabtu pukul 00.00 sampai 04.00 ketika trafik paling rendah, serta menyiapkan maintenance page dan kanal komunikasi darurat. Build artifact final yang telah lulus UAT dipromosikan ke staging, lalu menjalani smoke test dengan data tiruan yang menyerupai produksi. Script migrasi data diuji berulang kali untuk memindahkan 85.000 arsip permohonan lama tanpa kehilangan riwayat. Sebelum eksekusi, backup penuh dibuat dan titik pemulihan diverifikasi. Pada malam rilis, tim menjalankan checklist langkah demi langkah: menghentikan layanan lama, menjalankan migrasi, men-deploy aplikasi, mengaktifkan load balancer, dan memeriksa health endpoint. Smoke test pasca-deploy mencakup login, pengajuan izin, unggah dokumen, dan pencarian status. Karena semuanya hijau, lalu lintas pengguna dialihkan secara bertahap dan sistem lama dimatikan setelah masa observasi. Tidak ada downtime yang berarti bagi masyarakat. Setelah rilis, Business Analyst menggelar pelatihan bagi 120 staf dalam tiga sesi selama seminggu, membagikan user manual, dan membuka helpdesk. Monitoring dan alerting diaktifkan melalui dashboard serta notifikasi Telegram agar gangguan terdeteksi lebih cepat. Post-Deployment Verification Report mencatat seluruh langkah, kendala, dan tindakan perbaikan sebagai pelajaran untuk rilis berikutnya.",
      highlight:
        "Output kunci: Zero-downtime deployment, 120 staf terlatih, monitoring aktif dengan alerting via Telegram Bot.",
    },
    learningOutcomes: learningOutcomesByPhase.deployment,
    glossary: glossaryByPhase.deployment,
    practice: practiceByPhase.deployment,
  },
  {
    id: "maintenance",
    number: 7,
    name: "Maintenance",
    nameId: "Pemeliharaan Sistem, Bug Patching, & Change Request",
    icon: "Wrench",
    theme: {
      accent: "text-rose-700",
      bg: "bg-rose-50",
      border: "border-rose-900",
      solid: "bg-rose-900",
      tag: "bg-rose-900 text-rose-100",
    },
    objective:
      "Memastikan sistem berjalan optimal pasca-rilis melalui pemantauan berkelanjutan, penanganan bug produksi, pengelolaan change request, dan perencanaan pengembangan versi berikutnya.",
    roles: [
      {
        title: "System Analyst (SA)",
        description:
          "Menganalisis dan mendokumentasikan setiap Change Request (CR) dari pengguna, mengevaluasi dampak teknis, dan memprioritaskan backlog pemeliharaan.",
      },
      {
        title: "Support Engineer / Helpdesk",
        description:
          "Menerima laporan bug dari pengguna, melakukan triage, dan berkoordinasi dengan developer untuk hotfix kritis.",
      },
      {
        title: "Product Owner (PO)",
        description:
          "Mengelola roadmap produk jangka panjang, memprioritaskan enhancement request berdasarkan value bisnis.",
      },
    ],
    artifacts: {
      inputs: [
        "Bug Report dari Pengguna Produksi",
        "Change Request Form",
        "System Monitoring Logs & Metrics",
        "Service Level Agreement (SLA)",
      ],
      outputs: [
        "Patch Release & Hotfix Documentation",
        "Change Request Log & Status Report",
        "System Performance Report (Monthly)",
        "Updated Technical Documentation",
        "Product Roadmap v.Next",
        "Post-Implementation Review Report",
      ],
    },
    keyActivities: [
      "Pemantauan performa sistem (monitoring & alerting)",
      "Triase & penanganan bug produksi (SLA-based)",
      "Pengelolaan Change Request (CR) Process",
      "Security patching & dependency update",
      "Perencanaan versi rilis berikutnya",
    ],
    caseStudy: {
      projectName: "Evaluasi SIMRS RSU Medika Nusantara Enam Bulan Pasca Rilis",
      domainTag: "Healthcare",
      executiveSummary:
        "Enam bulan pasca-rilis, SIMRS RSU Medika Nusantara menangani 34 change request dengan 12 bug kritis yang semuanya selesai sesuai SLA. Tim memprioritaskan 22 enhancement untuk versi 1.1 dan mengoptimalkan query pelaporan yang melambat. Hasilnya adalah uptime 99,7% dan roadmap perbaikan berkelanjutan yang disetujui stakeholder.",
      description:
        "Enam bulan setelah SIMRS RSU Medika Nusantara digunakan, tim pemeliharaan menghadapi arus laporan pengguna yang terus bertambah. Support Engineer menerima tiket melalui helpdesk, melakukan triase berdasarkan dampak dan urgensi, lalu meneruskannya ke developer atau System Analyst. Service Level Agreement menetapkan bug kritis harus ditangani dalam empat jam, sedangkan permintaan perubahan non-mendesak masuk ke backlog. Dari 34 change request yang tercatat, 12 di antaranya adalah bug kritis: kegagalan cetak label farmasi, data pasien tidak tersinkron setelah pendaftaran ulang, dan antrean poli yang tidak ter-reset pada pergantian shift. Semua bug kritis diselesaikan dalam SLA melalui hotfix yang diuji di staging sebelum dirilis. Dua puluh dua permintaan lain berupa enhancement, seperti laporan pendapatan per poli, integrasi klaim asuransi, dan tampilan dashboard manajemen. System Analyst mengevaluasi dampak teknis, estimasi usaha, dan nilai bisnis setiap permintaan bersama Product Owner, lalu memprioritaskannya untuk roadmap versi 1.1. Selain penanganan tiket, tim memantau performa sistem melalui dashboard. Ditemukan modul pelaporan melambat dari tiga menit menjadi dua puluh menit setelah volume data naik. Analisis EXPLAIN ANALYZE menunjukkan full table scan pada tabel kunjungan dan indeks yang tidak terpakai. Query diperbaiki, indeks ditambahkan, dan waktu laporan kembali di bawah empat menit. Tim juga menerapkan security patching bulanan serta memperbarui dependensi yang rentan. Post-Implementation Review dilakukan setiap kuartal untuk menilai uptime, kepatuhan SLA, dan kepuasan pengguna, menghasilkan uptime 99,7% dan rencana peningkatan berkelanjutan.",
      highlight:
        "Output kunci: Uptime 99.7%, semua CR dikategori Critical diselesaikan dalam SLA, roadmap v1.1 disetujui.",
    },
    learningOutcomes: learningOutcomesByPhase.maintenance,
    glossary: glossaryByPhase.maintenance,
    practice: practiceByPhase.maintenance,
  },
];

export function isSdlcPhaseId(value: string): value is SdlcPhaseId {
  return sdlcPhases.some((phase) => phase.id === value);
}
