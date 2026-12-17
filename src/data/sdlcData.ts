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

export interface SdlcCrossIndustryNote {
  sector: string;
  adaptation: string;
}

export interface SdlcCaseStudy {
  projectName: string;
  domainTag?: string;
  executiveSummary: string;
  description: string;
  highlight: string;
  timeline: SdlcTimelineMilestone[];
  crossIndustryNotes: SdlcCrossIndustryNote[];
}

export interface SdlcAnalogy {
  title: string;
  scenario: string;
}

export interface SdlcWorkedExampleSection {
  heading: string;
  content?: string;
  items?: string[];
}

export interface SdlcWorkedExample {
  title: string;
  artifactName: string;
  context: string;
  sections: SdlcWorkedExampleSection[];
}

export interface SdlcHandoff {
  from: string;
  to: string;
  deliverable: string;
}

export interface SdlcCareerContext {
  handoffs: SdlcHandoff[];
  interviewQuestion: string;
  interviewGuide: string;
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
  analogy: SdlcAnalogy;
  workedExample: SdlcWorkedExample;
  careerContext: SdlcCareerContext;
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
      projectName: "KlinikKita: Platform Layanan Klinik Terpadu",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Jaringan 12 klinik pratama menggagas platform KlinikKita untuk memangkas antrean pendaftaran manual yang mencapai 45 menit. Tim menyusun Project Charter dan studi kelayakan TELOS yang membuktikan ROI positif dalam 10 bulan, sehingga proyek mendapat lampu hijau untuk masuk ke fase analisis kebutuhan.",
      description:
        "Jaringan 12 klinik pratama menghadapi keluhan pasien karena antrean pendaftaran manual rata-rata memakan waktu 45 menit dan berkas rekam kunjungan kertas kerap terselip saat jam sibuk. Pada fase Planning, Project Manager dan Business Analyst mengawali langkah dengan membaca Business Problem Statement dari manajemen klinik serta mewawancarai 24 pasien, 8 petugas loket, dan 6 dokter umum. Hasil wawancara menunjukkan bahwa 70 persen keterlambatan terjadi karena verifikasi data pasien lama dan pencatatan nomor antrean dilakukan berulang di loket. Tim kemudian menyusun studi kelayakan menggunakan kerangka TELOS. Secara teknis, infrastruktur cloud dan integrasi BPJS P-Care memungkinkan dengan arsitektur web responsif. Secara ekonomi, investasi awal Rp650 juta diproyeksikan mencapai titik impas dalam 10 bulan melalui efisiensi administrasi dan peningkatan kapasitas kunjungan harian sebesar 25 persen. Secara hukum dan operasional, sistem wajib menjaga kerahasiaan data medis sesuai regulasi rekam medis elektronik serta mudah dipakai petugas loket senior. Seluruh temuan dirangkum ke dalam Project Charter KlinikKita yang menetapkan ruang lingkup MVP berupa pendaftaran daring, antrean digital real-time, dan ringkasan kunjungan pasien, lengkap dengan struktur tim RACI, anggaran terkunci, jadwal induk 16 minggu, serta Risk Register awal yang mencatat risiko migrasi data. Dokumen Project Charter dan Feasibility Study ini menjadi masukan resmi bagi fase Analysis berikutnya agar seluruh tim memiliki acuan ruang lingkup yang sama.",
      highlight:
        "Output kunci: Project Charter KlinikKita, Studi Kelayakan TELOS (ROI 10 bulan), dan Risk Register awal.",
      timeline: [
        {
          stage: "Identifikasi Masalah",
          duration: "Minggu 1",
          milestone: "Wawancara 24 pasien, 8 petugas loket, dan 6 dokter selesai",
        },
        {
          stage: "Studi Kelayakan",
          duration: "Minggu 2-3",
          milestone: "Analisis TELOS membuktikan ROI positif dalam 10 bulan",
        },
        {
          stage: "Go Decision",
          duration: "Minggu 4",
          milestone: "Project Charter KlinikKita disetujui komite pengarah",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "Studi kelayakan menekankan kepatuhan regulasi OJK/BI, audit keamanan siber sejak hari pertama, dan perhitungan risiko kredit atau fraud.",
        },
        {
          sector: "Layanan Pemerintah (GovTech)",
          adaptation:
            "Perencanaan berfokus pada keselarasan anggaran tahunan instansi, standar interoperabilitas data nasional, serta kesiapan adopsi aparatur lintas daerah.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.planning,
    glossary: glossaryByPhase.planning,
    practice: practiceByPhase.planning,
    analogy: {
      title: "Merencanakan Pesta Pernikahan Sebelum Sewa Gedung",
      scenario:
        "Sebelum memesan katering atau mencetak undangan, Anda menentukan anggaran, jumlah tamu, dan tanggal agar acara tidak membengkak di tengah jalan. Di SDLC, fase Planning memastikan proyek layak secara biaya, waktu, dan manfaat sebelum satu baris kode pun ditulis.",
    },
    workedExample: {
      title: "Ringkasan Project Charter KlinikKita v1.0",
      artifactName: "Project Charter (Dokumen Kontrak Proyek)",
      context:
        "Dokumen ringkas yang disetujui sponsor proyek sebagai dasar resmi memulai pengembangan platform KlinikKita.",
      sections: [
        {
          heading: "Tujuan & Ruang Lingkup MVP",
          content:
            "Membangun modul pendaftaran pasien daring, antrean poli real-time, dan ringkasan rekam kunjungan untuk 12 klinik pratama dalam 16 minggu.",
        },
        {
          heading: "Kriteria Keberhasilan (KPI)",
          items: [
            "Waktu tunggu pendaftaran turun dari 45 menit menjadi di bawah 10 menit.",
            "Minimal 60% pasien melakukan check-in mandiri melalui ponsel dalam 3 bulan pertama.",
            "Nol kehilangan data riwayat kunjungan pasien.",
          ],
        },
        {
          heading: "Batasan & Risiko Utama",
          items: [
            "Di luar ruang lingkup MVP: modul penagihan asuransi swasta dan apotek eksternal.",
            "Risiko utama: resistensi petugas loket senior (mitigasi: pelatihan bertahap 2 minggu sebelum rilis).",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "Business Analyst",
          to: "Project Manager",
          deliverable: "Business Case & hasil studi kelayakan TELOS",
        },
        {
          from: "Project Manager",
          to: "System Analyst & Tim Analysis",
          deliverable: "Project Charter resmi yang telah ditandatangani sponsor",
        },
      ],
      interviewQuestion:
        "Bagaimana Anda meyakinkan pemangku kepentingan ketika anggaran yang diminta tidak mencukupi seluruh fitur yang mereka inginkan?",
      interviewGuide:
        "Jelaskan cara memprioritaskan fitur berbasis dampak bisnis dan biaya (seperti kerangka MoSCoW), memisahkan MVP dari fase lanjutan, serta menunjukkan angka ROI yang terukur.",
    },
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
      projectName: "KlinikKita: Spesifikasi Kebutuhan & Alur Antrean",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Berbekal Project Charter KlinikKita dari fase Planning, System Analyst memetakan alur pendaftaran pasien dari kondisi manual ke digital. Tim menghasilkan Software Requirements Specification (SRS) berisi 18 use case dan Product Backlog terukur sebagai dasar perancangan sistem.",
      description:
        "Berangkat dari Project Charter KlinikKita yang disetujui pada fase Planning, tim Analysis bertugas menerjemahkan target pemangkasan waktu tunggu menjadi spesifikasi teknis yang tidak ambigu. System Analyst dan Business Analyst menggelar lokakarya elicitasi bersama kepala klinik, perawat triase, petugas loket, serta perwakilan pasien. Melalui observasi langsung di jam sibuk pagi, tim memetakan diagram proses As-Is yang memperlihatkan penumpukan berkas di meja pendaftaran, lalu merancang proses To-Be dengan check-in kode QR mandiri. Dari 32 permintaan fitur yang masuk, tim melakukan prioritisasi menggunakan metode MoSCoW dan menyepakati 18 use case inti untuk rilis MVP, meliputi registrasi pasien baru, verifikasi nomor BPJS, pemesanan nomor antrean poli, serta pencatatan ringkasan kunjungan oleh dokter. Setiap kebutuhan fungsional ditulis berpasangan dengan kebutuhan non-fungsional, seperti waktu respons pencarian pasien di bawah dua detik dan enkripsi data medis saat transit maupun tersimpan. Tim juga menyusun Data Flow Diagram untuk memastikan alur data pasien dari loket hingga ruang periksa tidak mengalami duplikasi. Seluruh rincian dirangkum ke dalam dokumen Software Requirements Specification (SRS) KlinikKita beserta Product Backlog berisi User Story dan Acceptance Criteria berformat Given-When-Then. Setelah ditinjau dan ditandatangani oleh perwakilan manajemen klinik, dokumen SRS ini resmi dikunci sebagai masukan utama bagi tim arsitek dan desainer pada fase Design agar perancangan teknis berjalan akurat.",
      highlight:
        "Output kunci: SRS KlinikKita (18 use case), Product Backlog dengan Given-When-Then, dan BPMN To-Be.",
      timeline: [
        {
          stage: "Elicitasi",
          duration: "Minggu 5",
          milestone: "Observasi loket klinik dan pemetaan proses As-Is selesai",
        },
        {
          stage: "Pemodelan",
          duration: "Minggu 6",
          milestone: "18 use case MVP dan kebutuhan non-fungsional terdokumentasi",
        },
        {
          stage: "Sign-off SRS",
          duration: "Minggu 7",
          milestone: "SRS KlinikKita disetujui manajemen klinik sebagai baseline",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Logistik & Rantai Pasok",
          adaptation:
            "Analisis kebutuhan berfokus pada pelacakan status barang secara luring (offline-first) di area gudang minim sinyal serta integrasi pemindai barcode.",
        },
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "SRS wajib memuat aturan validasi kepatuhan ketat seperti batas transaksi harian, verifikasi biometrik e-KYC, dan jejak audit yang tidak dapat diubah.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.analysis,
    glossary: glossaryByPhase.analysis,
    practice: practiceByPhase.analysis,
    analogy: {
      title: "Mencatat Pesanan Pelanggan Restoran Sebelum Memasak",
      scenario:
        "Pelayan memastikan apakah pelanggan ingin pedas, tanpa kacang, atau dibungkus agar koki tidak salah masak. Di SDLC, fase Analysis memastikan seluruh kebutuhan pengguna tercatat jelas dan dapat diuji sebelum tim mulai merancang sistem.",
    },
    workedExample: {
      title: "User Story: Check-In Antrean Mandiri KlinikKita",
      artifactName: "Product Backlog Item (User Story & Acceptance Criteria)",
      context:
        "Salah satu cerita pengguna prioritas tinggi dari SRS KlinikKita untuk memangkas antrean loket.",
      sections: [
        {
          heading: "User Story",
          content:
            "Sebagai pasien lama KlinikKita, saya ingin melakukan check-in antrean poli melalui ponsel sebelum tiba di klinik agar saya tidak perlu mengantre di loket pendaftaran.",
        },
        {
          heading: "Acceptance Criteria (Given-When-Then)",
          items: [
            "Given pasien sudah terdaftar dan memiliki jadwal kunjungan hari ini, When pasien menekan tombol 'Check-In Sekarang' dalam radius 5 km dari klinik, Then sistem menerbitkan nomor antrean poli dan menampilkan estimasi waktu panggil.",
            "Given pasien menekan tombol 'Check-In Sekarang' di luar jam operasional poli, When sistem memvalidasi jadwal dokter, Then sistem menampilkan pesan informatif jadwal buka poli berikutnya.",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "Business Analyst",
          to: "System Analyst",
          deliverable: "Daftar kebutuhan bisnis tervalidasi & hasil wawancara pengguna",
        },
        {
          from: "System Analyst",
          to: "Software Architect & UI/UX Designer",
          deliverable: "Dokumen SRS resmi & Product Backlog berformat Given-When-Then",
        },
      ],
      interviewQuestion:
        "Bagaimana cara Anda memastikan kebutuhan yang ditulis tidak multitafsir bagi tim developer dan QA?",
      interviewGuide:
        "Tekankan penggunaan Acceptance Criteria yang terukur (seperti Given-When-Then), definisi batasan yang jelas, serta sesi review bersama antara BA, developer, dan QA sebelum sprint dimulai.",
    },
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
      projectName: "KlinikKita: Arsitektur Sistem, ERD 3NF, & Prototipe UI",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Menggunakan dokumen SRS KlinikKita dari fase Analysis, tim Design merancang blueprint arsitektur, skema basis data 3NF, kontrak API, serta prototipe antarmuka. Seluruh desain diuji langsung kepada petugas loket dan pasien sebelum fase penulisan kode dimulai.",
      description:
        "Berbekal dokumen SRS KlinikKita dan Product Backlog dari fase Analysis, tim Design menerjemahkan 18 use case ke dalam rancangan teknis yang siap dibangun. Solution Architect memilih arsitektur modular monolith berbasis REST API agar pengembangan cepat namun tetap rapi memisahkan modul pasien, antrean, dan rekam kunjungan. Database Administrator merancang Entity Relationship Diagram (ERD) berisi 14 tabel yang dinormalisasi hingga bentuk normal ketiga (3NF) untuk mencegah duplikasi data dokter, poli, dan riwayat kunjungan pasien. Sementara itu, tim UI/UX merancang Design System dengan kontras warna tinggi serta ukuran tombol besar agar mudah dibaca oleh pasien lansia maupun petugas loket senior. Sebanyak 34 layar prototipe interaktif di Figma diuji melalui sesi usability testing bersama 6 pasien dan 4 petugas loket. Hasilnya menunjukkan alur pemilihan jadwal dokter perlu disederhanakan dari empat langkah menjadi dua langkah saja. Seluruh endpoint pendaftaran dan antrean juga didokumentasikan menggunakan standar OpenAPI (Swagger) lengkap dengan contoh payload JSON dan kode status galat. Pada akhir fase, tim menggelar design review bersama perwakilan developer dan QA untuk memastikan tidak ada celah arsitektur maupun ambiguitas antarmuka. Blueprint ERD 3NF, OpenAPI Contract, dan prototipe Figma ini menjadi masukan resmi bagi fase Development sehingga tim pengembang dapat langsung menulis kode aplikasi tanpa menebak keputusan desain arsitektur.",
      highlight:
        "Output kunci: ERD 14 tabel (3NF), OpenAPI Contract, dan prototipe Figma 34 layar teruji.",
      timeline: [
        {
          stage: "Arsitektur & ERD",
          duration: "Minggu 8",
          milestone: "Arsitektur modular dan ERD 14 tabel 3NF disetujui",
        },
        {
          stage: "UI/UX & Kontrak API",
          duration: "Minggu 9",
          milestone: "Prototipe Figma 34 layar dan OpenAPI Contract rampung",
        },
        {
          stage: "Design Review",
          duration: "Minggu 10",
          milestone: "Usability testing selesai dan blueprint siap dikodekan",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "Desain arsitektur memprioritaskan mekanisme idempotency pada API pembayaran agar transaksi tidak terpotong dua kali saat jaringan tidak stabil.",
        },
        {
          sector: "Layanan Pemerintah (GovTech)",
          adaptation:
            "Perancangan antarmuka wajib memenuhi standar aksesibilitas WCAG AA agar dapat diakses penyandang disabilitas dan perangkat berspesifikasi rendah.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.design,
    glossary: glossaryByPhase.design,
    practice: practiceByPhase.design,
    analogy: {
      title: "Membuat Denah Rumah Sebelum Memasang Batu Bata",
      scenario:
        "Arsitek menggambar letak kamar, jalur pipa air, dan instalasi listrik agar tukang tidak membongkar tembok di kemudian hari. Di SDLC, fase Design menyusun denah tampilan, struktur data, dan alur sistem sebelum pemrograman dimulai.",
    },
    workedExample: {
      title: "Normalisasi Tabel Kunjungan Pasien (Sebelum vs Sesudah 3NF)",
      artifactName: "Database Schema Design (ERD 3NF)",
      context:
        "Contoh pemisahan tabel pada basis data KlinikKita agar nama dokter dan nama poli tidak berulang di setiap baris transaksi.",
      sections: [
        {
          heading: "Sebelum Normalisasi (Masih Redundan)",
          content:
            "Tabel kunjungan_mentah(id_kunjungan, tanggal, nama_pasien, no_hp_pasien, nama_dokter, spesialisasi_dokter, nama_poli). Jika satu dokter melayani 100 pasien, nama dan spesialisasinya ditulis ulang 100 kali.",
        },
        {
          heading: "Sesudah Normalisasi 3NF (Terpisah & Rapi)",
          items: [
            "pasien(id_pasien, nama_pasien, no_hp_pasien)",
            "poli(id_poli, nama_poli)",
            "dokter(id_dokter, nama_dokter, spesialisasi, id_poli)",
            "kunjungan(id_kunjungan, tanggal, id_pasien, id_dokter, nomor_antrean)",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "UI/UX Designer",
          to: "Frontend Developer",
          deliverable: "Design System, prototipe Figma interaktif, & spesifikasi aset",
        },
        {
          from: "Software Architect & DBA",
          to: "Backend Developer",
          deliverable: "Dokumen SDD, ERD 3NF, & kontrak OpenAPI (Swagger)",
        },
      ],
      interviewQuestion:
        "Mengapa normalisasi database hingga 3NF penting, dan kapan kita justru boleh melakukan denormalisasi?",
      interviewGuide:
        "Jelaskan bahwa 3NF mencegah anomali pembaruan dan duplikasi data, sedangkan denormalisasi terkontrol boleh dilakukan untuk mempercepat kueri analitik atau laporan yang sering dibaca.",
    },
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
      projectName: "KlinikKita: Implementasi Kode, Git Flow, & CI/CD",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Berpedoman pada ERD 3NF, OpenAPI Contract, dan prototipe Figma dari fase Design, empat developer membangun platform KlinikKita dalam tiga sprint. Penerapan Git Flow, code review wajib, dan unit test coverage 84% menghasilkan build release candidate yang stabil untuk fase Testing.",
      description:
        "Berangkat dari ERD 3NF, OpenAPI Contract, dan prototipe Figma yang disahkan pada fase Design, tim Development KlinikKita mulai menulis kode produksi. Empat developer (dua frontend dan dua backend) bekerja paralel dalam tiga sprint berdurasi dua minggu per sprint. Agar pekerjaan tidak saling menimpa, tim menerapkan alur percabangan Git Flow sederhana: setiap fitur baru dikerjakan di branch feature/nama-fitur dari branch develop. Sebelum kode digabungkan, developer wajib membuka Pull Request (PR) yang harus disetujui minimal satu rekan tim serta lolos pemeriksaan otomatis CI/CD berupa linter, TypeScript check, dan unit test. Tim backend membangun endpoint antrean real-time dan integrasi verifikasi BPJS sesuai kontrak OpenAPI, sedangkan tim frontend menerjemahkan prototipe Figma menjadi komponen React aksesibel yang terhubung ke API. Untuk menjaga keandalan logika bisnis seperti perhitungan nomor antrean poli dan validasi jadwal dokter, developer menulis unit test hingga mencapai cakupan 84 persen. DevOps Engineer menyiapkan lingkungan staging berbasis Docker agar hasil build setiap akhir sprint dapat langsung didemokan kepada perwakilan klinik untuk mendapatkan umpan balik cepat. Pada akhir minggu ke-13, seluruh 18 use case MVP selesai dikodekan dengan lebih dari 420 commit terstruktur dan menghasilkan Build Artifact Release Candidate v1.0-rc1 yang siap diserahkan ke tim QA pada fase Testing untuk diuji secara menyeluruh dan terstruktur sebelum dirilis.",
      highlight:
        "Output kunci: Build Artifact Release Candidate v1.0-rc1, 420+ commit terstruktur, dan unit test coverage 84%.",
      timeline: [
        {
          stage: "Sprint 1",
          duration: "Minggu 11",
          milestone: "Setup repositori Git, CI/CD pipeline, dan modul registrasi pasien",
        },
        {
          stage: "Sprint 2",
          duration: "Minggu 12",
          milestone: "Modul antrean poli real-time dan integrasi BPJS selesai",
        },
        {
          stage: "Sprint 3",
          duration: "Minggu 13",
          milestone: "Modul rekam kunjungan rampung, Build Release Candidate v1.0-rc1 dirilis",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "Setiap Pull Request wajib melewati pemindaian keamanan statis (SAST) dan pemeriksaan ketergantungan pustaka sebelum diizinkan merge.",
        },
        {
          sector: "E-Commerce & Ritel",
          adaptation:
            "Tim sering memakai feature flags agar fitur promo musiman dapat digabungkan ke branch utama lebih awal tanpa langsung aktif di produksi.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.development,
    glossary: glossaryByPhase.development,
    practice: practiceByPhase.development,
    analogy: {
      title: "Merakit Mobil di Lini Produksi dengan Pemeriksaan Tiap Stasiun",
      scenario:
        "Setiap teknisi memasang komponen sesuai cetak biru, lalu baut dan rem diperiksa sebelum mobil berpindah ke stasiun berikutnya. Di SDLC, fase Development mengubah rancangan menjadi kode nyata yang diperiksa lewat code review dan tes otomatis.",
    },
    workedExample: {
      title: "Alur Percabangan Git & Syarat Pull Request KlinikKita",
      artifactName: "Git Branching & Pull Request Policy",
      context:
        "Aturan standar yang dijalankan tim developer KlinikKita agar kode di branch utama selalu siap rilis.",
      sections: [
        {
          heading: "Alur Percabangan (Branching)",
          items: [
            "main: berisi kode produksi yang sudah teruji.",
            "develop: branch integrasi untuk fitur yang selesai diuji di staging.",
            "feature/antrean-poli: branch kerja harian developer untuk satu fitur spesifik.",
          ],
        },
        {
          heading: "Syarat Wajib Sebelum Merge Pull Request",
          items: [
            "Minimal 1 persetujuan (approval) dari rekan developer melalui code review.",
            "Pipeline CI/CD hijau: npm run lint, tsc --noEmit, dan unit test lulus 100%.",
            "Tidak ada konflik merge dan deskripsi PR mencantumkan ID tiket fitur.",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "Backend & Frontend Developer",
          to: "Tech Lead / Peer Reviewer",
          deliverable: "Pull Request berisi kode fitur + unit test untuk ditinjau",
        },
        {
          from: "Tim Development & DevOps",
          to: "QA Engineer (Tim Testing)",
          deliverable: "Build Artifact Release Candidate (v1.0-rc1) di lingkungan staging",
        },
      ],
      interviewQuestion:
        "Apa yang Anda perhatikan saat melakukan code review terhadap Pull Request rekan tim?",
      interviewGuide:
        "Fokus pada kebenaran logika terhadap acceptance criteria, keterbacaan kode, penanganan error atau edge case, cakupan unit test, serta tidak adanya celah keamanan, bukan sekadar gaya penulisan.",
    },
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
      projectName: "KlinikKita: Pengujian QA, Uji Beban, & UAT Klinik",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Menerima Build Release Candidate v1.0-rc1 dari fase Development serta SRS dari fase Analysis, tim QA menguji KlinikKita dengan 96 test case. Sebanyak 11 bug berhasil ditemukan dan diperbaiki sebelum UAT bersama petugas klinik menghasilkan sign-off resmi.",
      description:
        "Menerima Build Artifact Release Candidate v1.0-rc1 dari fase Development serta acuan Acceptance Criteria dari SRS fase Analysis, tim QA KlinikKita memulai pengujian menyeluruh di lingkungan staging. QA Engineer menyusun Test Plan berisi 96 test case menggunakan teknik Blackbox Equivalence Partitioning dan Boundary Value Analysis, misalnya menguji input NIK 16 digit, batas usia pasien, serta skenario dua pasien menekan tombol check-in pada detik yang sama. Selama eksekusi pengujian fungsional, QA menemukan 11 bug, termasuk 2 bug berstatus Critical: nomor antrean poli sempat melompat ganda saat koneksi internet klinik terputus sesaat, dan ringkasan alergi obat tidak tampil di layar dokter. Setiap temuan dicatat ke dalam Bug Report lengkap dengan langkah reproduksi, tingkat Severity, dan Priority agar tim developer segera memperbaikinya. Setelah perbaikan selesai, QA menjalankan regression testing untuk memastikan tidak ada fitur lain yang rusak, serta load testing dengan simulasi 300 pasien melakukan check-in bersamaan pada jam buka pagi. Seluruh metrik respons bertahan di bawah 1,5 detik. Pada tahap akhir, 6 petugas loket dan 4 dokter mitra mengikuti User Acceptance Testing (UAT) selama tiga hari menggunakan skenario kunjungan nyata. Setelah nol bug kritis tersisa, manajemen klinik menandatangani UAT Sign-off Report sebagai tiket masuk fase Deployment agar aplikasi dapat dirilis ke produksi dengan aman.",
      highlight:
        "Output kunci: 96 test case lulus, 0 bug kritis tersisa, dan UAT Sign-off Report ditandatangani klinik.",
      timeline: [
        {
          stage: "Test Plan & Kasus Uji",
          duration: "Minggu 14 (Hari 1-2)",
          milestone: "96 test case diturunkan dari Acceptance Criteria SRS KlinikKita",
        },
        {
          stage: "Eksekusi & Bug Fixing",
          duration: "Minggu 14 (Hari 3-5)",
          milestone: "11 bug ditemukan, diperbaiki developer, dan lulus regression test",
        },
        {
          stage: "Load Test & UAT",
          duration: "Minggu 15 (Hari 1-3)",
          milestone: "Uji beban 300 pengguna lulus, UAT Sign-off Report ditandatangani",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "Pengujian wajib mencakup penetration testing oleh pihak ketiga independen serta uji rekonsiliasi saldo hingga tingkat sen rupiah.",
        },
        {
          sector: "Logistik & Rantai Pasok",
          adaptation:
            "QA melakukan pengujian lapangan di kondisi sinyal lemah dan simulasi ribuan pemindaian resi serentak saat puncak kampanye belanja.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.testing,
    glossary: glossaryByPhase.testing,
    practice: practiceByPhase.testing,
    analogy: {
      title: "Uji Laik Jalan Mobil Sebelum Dikirim ke Dealer",
      scenario:
        "Sebelum mobil dijual ke pembeli, penguji mengetes rem di jalan basah, lampu sein, hingga sabuk pengaman agar tidak ada cacat berbahaya. Di SDLC, fase Testing memastikan seluruh fitur bekerja sesuai janji dan bebas bug kritis sebelum dipakai pengguna nyata.",
    },
    workedExample: {
      title: "Contoh Test Case & Bug Report KlinikKita",
      artifactName: "Test Case & Defect Log (QA)",
      context:
        "Contoh nyata bagaimana QA menguji fitur check-in KlinikKita dan melaporkan temuan bug kepada developer.",
      sections: [
        {
          heading: "Test Case TC-014: Check-In Antrean Poli",
          items: [
            "Prasyarat: Pasien terdaftar dengan jadwal Poli Umum hari ini.",
            "Langkah: Buka menu Check-In -> Tekan 'Check-In Sekarang' -> Muat ulang halaman.",
            "Hasil Diharapkan: Sistem menampilkan 1 nomor antrean unik (misal A-012) yang tidak berubah saat halaman dimuat ulang.",
          ],
        },
        {
          heading: "Bug Report BUG-007: Nomor Antrean Ganda Saat Offline",
          items: [
            "Severity: Critical | Priority: P1 (Harus diperbaiki sebelum rilis).",
            "Deskripsi: Jika koneksi terputus tepat setelah klik Check-In lalu pengguna menekan ulang, sistem menerbitkan dua nomor antrean berbeda untuk satu pasien.",
            "Status: Fixed & Verified di v1.0-rc2.",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "QA Engineer",
          to: "Developer",
          deliverable: "Bug Report lengkap dengan langkah reproduksi, Severity, & Priority",
        },
        {
          from: "QA Lead & Perwakilan Klien",
          to: "DevOps & Release Manager",
          deliverable: "UAT Sign-off Report & Test Summary Report (lulus 0 bug kritis)",
        },
      ],
      interviewQuestion:
        "Apa perbedaan antara Severity dan Priority dalam sebuah Bug Report? Berikan contohnya.",
      interviewGuide:
        "Severity mengukur dampak teknis kerusakan pada sistem, sedangkan Priority mengukur urgensi bisnis untuk memperbaikinya. Contoh: salah ketik nama klinik di halaman utama memiliki Severity rendah (kosmetik) tetapi Priority tinggi (berdampak pada citra bisnis).",
    },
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
      projectName: "KlinikKita: Rilis Produksi Bertahap & Pelatihan Staf",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Berbekal UAT Sign-off Report dari fase Testing, tim DevOps merilis KlinikKita ke server produksi dengan strategi bertahap tanpa downtime. Sebanyak 48 petugas klinik dilatih, dan sistem monitoring aktif diserahkan ke tim operasional pada fase Maintenance.",
      description:
        "Berbekal UAT Sign-off Report dan Release Candidate v1.0-rc2 dari fase Testing, tim Deployment KlinikKita mengeksekusi rencana rilis ke lingkungan produksi. Sebelum menyentuh server utama, Release Manager memimpin rapat Go/No-Go bersama Tech Lead, QA Lead, dan perwakilan manajemen klinik untuk memverifikasi seluruh daftar periksa kesiapan, termasuk ketersediaan backup basis data serta skenario rollback otomatis jika terjadi galat kritis. DevOps Engineer memilih jendela rilis hari Minggu pukul 22.00 WIB saat seluruh klinik tutup, lalu memigrasikan 18.500 data master pasien lama ke skema 3NF baru dengan verifikasi checksum agar tidak ada satu pun rekam kunjungan yang terlewat. Aplikasi dirilis menggunakan strategi canary deployment: dua klinik percontohan diaktifkan lebih dulu pada Senin pagi selama dua hari, baru kemudian sepuluh klinik lainnya menyusul setelah metrik error rate tercatat nol persen. Pasca-deploy, tim menjalankan smoke test pada alur login, check-in antrean, dan penyimpanan ringkasan medis untuk memastikan seluruh layanan berjalan normal. Sementara itu, Business Analyst melatih 48 petugas loket dan perawat menggunakan panduan bergambar serta menyiapkan kanal helpdesk khusus minggu pertama agar transisi dari loket manual berjalan mulus. Seluruh catatan rilis, log konfigurasi server produksi, dan dashboard monitoring aktif menjadi masukan resmi bagi fase Maintenance guna menjaga keandalan layanan operasional seluruh klinik mitra setiap hari tanpa gangguan berarti.",
      highlight:
        "Output kunci: Go/No-Go Release Checklist, zero-downtime canary deployment di 12 klinik, dan 48 staf terlatih.",
      timeline: [
        {
          stage: "Rapat Go/No-Go",
          duration: "Minggu 15 (Hari 4)",
          milestone: "Checklist kesiapan, backup penuh, dan rollback plan disetujui",
        },
        {
          stage: "Canary Deployment",
          duration: "Minggu 16 (Hari 1-3)",
          milestone: "Rilis di 2 klinik percontohan lalu diperluas ke 12 klinik",
        },
        {
          stage: "Pelatihan & Serah-Terima",
          duration: "Minggu 16 (Hari 4-5)",
          milestone: "48 staf klinik terlatih dan dashboard monitoring aktif",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "E-Commerce & Ritel",
          adaptation:
            "Rilis besar dihindari menjelang puncak kampanye tanggal kembar (code freeze) dan memakai blue-green deployment untuk pemulihan instan.",
        },
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "Setiap perubahan produksi memerlukan persetujuan Change Advisory Board (CAB) serta pemisahan hak akses ketat antara pembuat kode dan eksekutor rilis.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.deployment,
    glossary: glossaryByPhase.deployment,
    practice: practiceByPhase.deployment,
    analogy: {
      title: "Pembukaan Resmi Restoran Setelah Uji Coba Dapur",
      scenario:
        "Sebelum pintu dibuka untuk umum, pemilik mengecek gas, kasir, dan kesiapan pelayan, lalu membuka untuk beberapa tamu dulu agar aman. Di SDLC, fase Deployment merilis aplikasi ke pengguna nyata secara bertahap dengan rencana cadangan jika terjadi gangguan.",
    },
    workedExample: {
      title: "Daftar Periksa Go / No-Go Release KlinikKita v1.0",
      artifactName: "Go/No-Go Release Checklist",
      context:
        "Daftar periksa terakhir yang ditinjau tim lintas peran beberapa jam sebelum aplikasi KlinikKita dibuka ke produksi.",
      sections: [
        {
          heading: "Kesiapan Teknis & Keamanan",
          items: [
            "[GO] UAT Sign-off Report ditandatangani dan 0 bug Critical/High tersisa.",
            "[GO] Backup penuh database produksi selesai dan teruji dapat dipulihkan (restore test).",
            "[GO] Rollback plan otomatis siap dijalankan dalam waktu kurang dari 5 menit.",
          ],
        },
        {
          heading: "Kesiapan Operasional & Bisnis",
          items: [
            "[GO] 48 petugas loket dari 12 klinik telah mengikuti sesi simulasi penggunaan.",
            "[GO] Tim on-call DevOps dan kanal helpdesk siaga selama 72 jam pertama pasca-rilis.",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "DevOps / Release Manager",
          to: "Tim Operasional & Support",
          deliverable: "Aplikasi aktif di produksi, Release Notes, & dashboard monitoring",
        },
        {
          from: "Business Analyst",
          to: "Pengguna Akhir (Staf Klinik)",
          deliverable: "User Manual bergambar & sesi pelatihan operasional",
        },
      ],
      interviewQuestion:
        "Apa perbedaan strategi Blue-Green Deployment dan Canary Deployment, serta kapan Anda memilih masing-masing?",
      interviewGuide:
        "Blue-Green menyiapkan dua lingkungan identik untuk perpindahan trafik instan (cocok saat butuh rollback super cepat), sedangkan Canary merilis ke sebagian kecil pengguna dulu untuk memantau metrik nyata sebelum rilis penuh.",
    },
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
      projectName: "KlinikKita: Pemeliharaan SLA, Hotfix, & Roadmap v1.1",
      domainTag: "Healthtech • KlinikKita",
      executiveSummary:
        "Tiga bulan pasca-rilis dari fase Deployment, tim operasional memantau KlinikKita dengan uptime 99,8%. Seluruh tiket Incident diselesaikan di bawah batas SLA, sementara masukan fitur baru dari 12 klinik dirangkum menjadi Change Request untuk siklus Planning versi 1.1.",
      description:
        "Tiga bulan setelah platform KlinikKita resmi beroperasi di 12 klinik pratama pada fase Deployment, tim Maintenance menjaga keandalan sistem sekaligus menampung kebutuhan pengembangan lanjutan. Support Engineer memantau dashboard telemetri serta kanal helpdesk setiap hari untuk memilah laporan yang masuk menjadi dua kategori tegas: Incident (gangguan fungsi yang sudah ada) dan Change Request (permintaan fitur baru). Ketika terjadi satu insiden prioritas tinggi berupa kegagalan sinkronisasi status BPJS akibat pembaruan sertifikat API eksternal, tim segera mengeksekusi hotfix di staging dan merilisnya dalam waktu 2 jam 15 menit, jauh di bawah batas SLA 4 jam, lengkap dengan dokumen Root Cause Analysis. Tim juga melakukan pembaruan keamanan rutin serta mengoptimalkan indeks tabel kunjungan setelah volume data menembus 45.000 transaksi agar waktu muat laporan tetap di bawah dua detik. Di sisi lain, manajemen klinik mengajukan 9 usulan fitur baru, seperti notifikasi WhatsApp otomatis dan integrasi apotek internal. System Analyst mengevaluasi dampak teknis dan nilai bisnis usulan tersebut bersama Product Owner, lalu menyusunnya menjadi dokumen Change Request (CR) resmi untuk masuk ke siklus Planning KlinikKita versi 1.1. Dengan demikian, akhir fase Maintenance menjadi jembatan kembali menuju fase awal SDLC secara berkesinambungan demi peningkatan kualitas layanan kesehatan pasien di seluruh jaringan klinik pratama mitra kami secara berkelanjutan.",
      highlight:
        "Output kunci: Uptime 99,8%, 100% Incident selesai di bawah SLA, dan dokumen Change Request v1.1.",
      timeline: [
        {
          stage: "Operasional & SLA",
          duration: "Bulan 1",
          milestone: "Monitoring aktif dan triase tiket helpdesk harian berjalan",
        },
        {
          stage: "Hotfix & Optimasi",
          duration: "Bulan 2",
          milestone: "Incident sinkronisasi BPJS tuntas dalam 2 jam 15 menit (SLA 4 jam)",
        },
        {
          stage: "Change Request v1.1",
          duration: "Bulan 3",
          milestone: "9 usulan fitur baru dirangkum menjadi CR untuk fase Planning berikutnya",
        },
      ],
      crossIndustryNotes: [
        {
          sector: "Perbankan & Fintech",
          adaptation:
            "SLA insiden pembayaran sangat ketat (sering di bawah 30 menit) dan setiap gangguan wajib dilaporkan dalam Post-Incident Review ke regulator.",
        },
        {
          sector: "Layanan Pemerintah (GovTech)",
          adaptation:
            "Pemeliharaan mencakup pembaruan rutin sesuai perubahan peraturan daerah atau kebijakan kementerian serta dukungan migrasi data antar-tahun anggaran.",
        },
      ],
    },
    learningOutcomes: learningOutcomesByPhase.maintenance,
    glossary: glossaryByPhase.maintenance,
    practice: practiceByPhase.maintenance,
    analogy: {
      title: "Servis Berkala Kendaraan Agar Tetap Prima di Jalan",
      scenario:
        "Setelah mobil dipakai setiap hari, pemilik mengganti oli secara rutin, menambal ban jika bocor di jalan, dan mempertimbangkan memasang aksesori baru. Di SDLC, fase Maintenance menjaga aplikasi tetap stabil, aman, dan terus berkembang mengikuti kebutuhan pengguna.",
    },
    workedExample: {
      title: "Perbandingan Tiket Incident (SLA) vs Change Request (v1.1)",
      artifactName: "Incident Ticket & Change Request Log",
      context:
        "Contoh nyata bagaimana tim Maintenance KlinikKita membedakan gangguan darurat dari permintaan fitur baru.",
      sections: [
        {
          heading: "Tiket Incident: INC-104 (Ditangani Segera Sesuai SLA)",
          items: [
            "Masalah: Verifikasi nomor BPJS pasien gagal dengan kode galat 502 sejak pukul 08.10 WIB.",
            "Target SLA: Maksimal 4 jam (Severity High).",
            "Tindakan: Hotfix pembaruan sertifikat SSL API BPJS dirilis pukul 10.25 WIB, disertai Root Cause Analysis (RCA).",
          ],
        },
        {
          heading: "Change Request: CR-019 (Dijadwalkan ke Siklus Planning v1.1)",
          items: [
            "Permintaan: Tambahkan pengingat jadwal kontrol pasien otomatis melalui WhatsApp H-1.",
            "Evaluasi Dampak: Membutuhkan integrasi vendor WhatsApp Business dan persetujuan anggaran baru.",
            "Keputusan: Disetujui masuk backlog KlinikKita v1.1, bukan dikerjakan sebagai hotfix.",
          ],
        },
      ],
    },
    careerContext: {
      handoffs: [
        {
          from: "Support Engineer",
          to: "Developer On-Call",
          deliverable: "Tiket Incident tervalidasi lengkap dengan log galat & tingkat SLA",
        },
        {
          from: "System Analyst",
          to: "Product Manager (Siklus Planning v1.1)",
          deliverable: "Dokumen Change Request (CR) beserta estimasi dampak teknis",
        },
      ],
      interviewQuestion:
        "Bagaimana Anda membedakan mana laporan pengguna yang harus ditangani sebagai Hotfix/Incident dan mana yang harus masuk sebagai Change Request?",
      interviewGuide:
        "Incident adalah penyimpangan dari perilaku sistem yang sudah disepakati (fitur rusak/down) dan harus segera dipulihkan sesuai SLA. Change Request adalah penambahan atau pengubahan cakupan di luar spesifikasi awal yang harus dievaluasi biaya dan prioritasnya.",
    },
  },
];

export function isSdlcPhaseId(value: string): value is SdlcPhaseId {
  return sdlcPhases.some((phase) => phase.id === value);
}
