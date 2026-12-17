import { learningOutcomesByPhase, practiceByPhase, type PracticeItem } from "./learningOutcomes";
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

export interface SdlcTimelineMilestone {
  stage: string;
  duration: string;
  milestone: string;
}

export interface SdlcCaseStudy {
  projectName: string;
  domainTag?: string;
  executiveSummary: string;
  description: string;
  highlight: string;
  timeline: SdlcTimelineMilestone[];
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
  practice: PracticeItem;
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
      {
        title: "Design Thinking Facilitator",
        description:
          "Mempraktikkan empati pengguna dan bengkel pemecahan masalah kreatif agar solusi digital memenuhi kebutuhan nyata pengguna.",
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
      projectName: "Aplikasi Pinjaman Online Startup Fintech DanaCepat",
      domainTag: "Startup Tech / Fintech",
      executiveSummary:
        "Startup fintech DanaCepat meluncurkan aplikasi pinjaman online untuk pekerja gig. Tim menyusun Project Charter dan studi kelayakan TELOS yang menunjukkan ROI positif dalam 14 bulan, lalu mendapatkan go decision dari steering committee sebelum pengembangan dimulai.",
      description:
        "DanaCepat adalah startup fintech yang ingin meluncurkan aplikasi pinjaman online khusus untuk pekerja gig yang sulit mendapat kredit konvensional karena tidak memiliki slip gaji. Fase Planning dimulai dengan Business Analyst dan Project Manager mewawancarai 30 pekerja gig, mitra pembiayaan, serta tim hukum untuk memetakan pain point dan persyaratan regulasi OJK. Temuan utama adalah kebutuhan model scoring alternatif berdasarkan data transaksi dompet digital, bukan slip gaji konvensional. Tim kemudian menyusun Business Case yang membandingkan tiga opsi: bekerja sama dengan bank mitra, membangun scoring kredit sendiri, atau membeli solusi white-label. Studi kelayakan TELOS dijalankan: dari sisi teknis, butuh integrasi API core banking, verifikasi identitas elektronik, dan infrastruktur cloud yang scalable; dari sisi ekonomi, investasi Rp2,1 miliar dengan proyeksi pendapatan bunga dan fee administrasi menghasilkan ROI positif dalam 14 bulan; dari sisi operasional, kesiapan tim customer support dan kepatuhan APU-PPT (Anti Pencucian Uang) diverifikasi. Project Charter mencakup ruang lingkup, milestone 12 bulan, RACI Matrix, serta Risk Register awal yang mencatat risiko regulator, default pinjaman, dan kebocoran data. KPI ditetapkan berupa penyaluran dana Rp50 miliar dalam setahun pertama dan rasio NPL di bawah 5%. Gantt Chart 12 bulan disetujui steering committee, anggaran fase awal dikunci, dan go decision diberikan sebelum tim melanjutkan ke analisis kebutuhan detail dan pengembangan model scoring.",
      highlight:
        "Output kunci: Project Charter, Studi Kelayakan TELOS dengan ROI positif dalam 14 bulan, dan Risk Register awal.",
      timeline: [
        {
          stage: "Awal Proyek",
          duration: "Minggu 1-2",
          milestone: "Business Problem Statement dan wawancara 30 pekerja gig selesai",
        },
        {
          stage: "Studi Kelayakan",
          duration: "Minggu 3-5",
          milestone: "Studi kelayakan TELOS selesai dengan ROI positif dalam 14 bulan",
        },
        {
          stage: "Go Decision",
          duration: "Minggu 6-8",
          milestone: "Project Charter disetujui steering committee, anggaran fase awal dikunci",
        },
      ],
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
      projectName: "Sistem Manajemen Donasi dan Program Non-Profit Yayasan Cahaya Nusantara",
      domainTag: "Non-Profit / Sosial",
      executiveSummary:
        "Yayasan Cahaya Nusantara perlu mengintegrasikan data donasi, pemberdayaan masyarakat, dan distribusi bantuan yang masih terpisah. System Analyst memimpin elicitasi dengan warga dan donatur, menghasilkan SRS yang mencakup 22 use case dan disetujui sebagai baseline pengembangan.",
      description:
        "Yayasan Cahaya Nusantara adalah organisasi non-profit yang mengelola program pemberdayaan masyarakat dan distribusi bantuan sosial di beberapa wilayah. Sekarang ini data donasi, pencatatan penerima manfaat, dan pelaporan distribusi masih dicatat secara manual di lapangan, sehingga laporan keuangan dan pertanggungjawaban kepada donatur sering terlambat. Fase Analysis dijalankan untuk menerjemahkan kebutuhan yayasan menjadi spesifikasi sistem yang dapat diuji. System Analyst memimpin sesi elicitasi dengan wawancara kepada pengurus yayasan, para donatur, relawan lapangan, serta kelompok masyarakat penerima bantuan. Serta dilakukan observasi langsung saat distribusi sembako dan pendaftaran penerima manfaat di lokasi. Tim memetakan proses bisnis As-Is menggunakan BPMN, lalu menyusun To-Be yang menghilangkan pencatatan ganda dan menambahkan validasi otomatis pada formulir penerima bantuan. Dari 40 kebutuhan awal, tim memvalidasi dan memprioritaskan menggunakan MoSCoW, menghasilkan 22 use case yang mencakup manajemen donasi, penerima manfaat, distribusi bantuan, dan pelaporan keuangan. Setiap kebutuhan diberi ID unik, aktor, prekondisi, alur utama, dan acceptance criteria yang dapat diuji bersama stakeholder. Hasilnya didokumentasikan dalam SRS yang menjadi baseline, ditandatangani oleh pengurus yayasan dan sponsor utama. Dengan baseline ini, setiap perubahan kebutuhan setelah fase berjalan harus melalui change request, sehingga tim teknis bekerja dari sumber kebenaran yang sama dan pertanggungjawaban sosial dapat diperhitungkan dengan baik. Setiap donasi dapat ditelusuri dari pemberi hingga penerima manfaat, menjamin transparansi yang diharapkan donatur.",
      highlight:
        "Output kunci: SRS dengan 22 use case, DFD Level 1-2, dan sign-off pengurus yayasan serta donatur.",
      timeline: [
        {
          stage: "Elicitasi",
          duration: "Minggu 1-3",
          milestone: "Wawancara donatur, relawan, dan masyarakat penerima bantuan selesai",
        },
        {
          stage: "Pemodelan & Validasi",
          duration: "Minggu 4-6",
          milestone: "BPMN As-Is dan To-Be disusun, 22 use case tervalidasi stakeholder",
        },
        {
          stage: "Baseline",
          duration: "Minggu 7-8",
          milestone: "SRS ditandatangani sebagai baseline pengembangan",
        },
      ],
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
      projectName: "Platform Pemantauan Pertanian Berkelanjutan TaniLestari (Agritech)",
      domainTag: "Lingkungan / Agritech",
      executiveSummary:
        "Perusahaan agritech TaniLestari membangun platform pemantauan lahan pertanian berkelanjutan untuk petani. Tim desain merancang ERD, UI/UX, dan API specification dengan sistem geospasial, lalu diuji ke petani sebelum coding dimulai.",
      description:
        "TaniLestari adalah startup agritech yang ingin membangun platform pemantauan lahan pertanian berkelanjutan untuk ribuan petani kecil. Setelah kebutuhan dianalisis, tim Design menyusun blueprint teknis yang menjadi acuan implementasi. Solution Architect memilih arsitektur modular untuk mendukung integrasi data sensor tanah, cuaca, dan citra satelit, dengan pemisahan domain katalog lahan, monitoring panen, dan rantai pasokan. Keputusan ini didokumentasikan dalam System Design Document bersama diagram deployment dan strategi skalabilitas. Database Administrator merancang ERD 24 entitas yang mendukung data spasial lahan, siklus tanam, dan riwayat panen. Normalisasi diterapkan hingga 3NF untuk menghindari redundansi data sensor yang besar, sementara tabel hasil panen dipartisi berdasarkan musim tanam. Tim UI/UX membangun design system yang ramah petani dengan ikon visual besar dan bahasa lokal, lalu membuat 60 layar mockup di Figma untuk alur petani, agronomi, dan admin. Mockup diuji melalui usability testing dengan sepuluh petani di lapangan; temuan utama adalah kerumitan input data panen, yang kemudian disederhanakan menjadi tiga langkah. API Specification ditulis dengan OpenAPI untuk setiap endpoint, mencakup skema data sensor, jadwal pengiriman, dan aturan autentikasi. Design review bersama developer menutup fase ini dengan checklist kesiapan coding, sehingga implementasi platform agritech tidak menebak keputusan arsitektur. Hasil desain ini menjadi referensi tunggal bagi tim developer selama implementasi berjalan.",
      highlight:
        "Output kunci: SDD, ERD 24 entitas, Figma prototype 60 screen yang diuji langsung ke petani.",
      timeline: [
        {
          stage: "Arsitektur & Basis Data",
          duration: "Minggu 1-3",
          milestone: "Arsitektur modular dan ERD 24 entitas disetujui",
        },
        {
          stage: "Desain UI/UX & API",
          duration: "Minggu 4-6",
          milestone: "60 layar mockup Figma dan OpenAPI specification selesai",
        },
        {
          stage: "Pengujian Desain",
          duration: "Minggu 7-8",
          milestone: "Usability testing dengan 10 petani, checklist kesiapan coding ditetapkan",
        },
      ],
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
      {
        title: "Citizen Developer",
        description:
          "Membuat alat bantu internal dan prototipe fitur dengan platform low-code untuk mempercepat kolaborasi tim non-teknis dan teknis.",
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
      timeline: [
        {
          stage: "Setup & Sprint Awal",
          duration: "Minggu 1-2",
          milestone: "Git Flow dan CI/CD pipeline dikonfigurasi, sprint 1 dimulai",
        },
        {
          stage: "Implementasi & Code Review",
          duration: "Minggu 3-10",
          milestone: "1.200+ commit, code review berlapis, unit test coverage 85%",
        },
        {
          stage: "Release Candidate",
          duration: "Minggu 11-12",
          milestone: "Release candidate siap, demo kepada Product Owner dan dinas",
        },
      ],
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
      timeline: [
        {
          stage: "Penyusunan Test Plan",
          duration: "Minggu 1-2",
          milestone: "Test Plan memetakan acceptance criteria SRS, 185 test case disusun",
        },
        {
          stage: "Eksekusi Pengujian",
          duration: "Minggu 3-6",
          milestone: "Blackbox & regression testing, 23 bug kritis ditemukan dan dicatat",
        },
        {
          stage: "UAT & Sign-off",
          duration: "Minggu 7-8",
          milestone: "Dua iterasi UAT, nol bug kritis tersisa, Test Summary Report disetujui",
        },
      ],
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
      {
        title: "Community Manager",
        description:
          "Mengelola feedback loop pengguna dan komunikasi rilis publik, sehingga masukan pengguna diakomodasi dalam pelatihan dan helpdesk pasca-rilis.",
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
      timeline: [
        {
          stage: "Persiapan Rilis",
          duration: "Minggu 1-2",
          milestone: "Deployment dan rollback plan disusun, backup verifikasi selesai",
        },
        {
          stage: "Eksekusi Deployment",
          duration: "Minggu 3",
          milestone: "Zero-downtime deployment via jendela dini hari, smoke test hijau",
        },
        {
          stage: "Pelatihan & Monitoring",
          duration: "Minggu 4-5",
          milestone: "120 staf terlatih, monitoring dan alerting via Telegram aktif",
        },
      ],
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
      timeline: [
        {
          stage: "Pemantauan & Triage",
          duration: "Bulan 1-3",
          milestone: "Helpdesk dan monitoring aktif, 34 change request dicatat",
        },
        {
          stage: "Penanganan Bug Kritis",
          duration: "Bulan 4-6",
          milestone: "12 bug kritis selesai sesuai SLA melalui hotfix staging",
        },
        {
          stage: "Roadmap v1.1",
          duration: "Bulan 7+",
          milestone: "22 enhancement diprioritaskan, uptime 99,7% tercapai",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.maintenance,
    glossary: glossaryByPhase.maintenance,
    practice: practiceByPhase.maintenance,
  },
];

export function isSdlcPhaseId(value: string): value is SdlcPhaseId {
  return sdlcPhases.some((phase) => phase.id === value);
}
