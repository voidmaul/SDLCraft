# Product Requirements Document (PRD) - Update SDLCraft v1.1 - v2.0

Nama Produk: SDLCraft (SDLC Interactive Explorer)
Dokumen: Update PRD Berbasis Umpan Balik Desainer Pembelajaran Senior (`feedback-indonesia.md`)
Disusun oleh: Senior IT Business Analyst (EdTech Domain)
Tanggal: 6 Desember 2026
Target Pembaca: Frontend Engineer, UI/UX Designer, Content/Curriculum Writer, QA Engineer
Dokumen Referensi: [feedback-indonesia.md](./feedback-indonesia.md), [README.md](./README.md)

---

## 1. Ringkasan Eksekutif & Konteks Bisnis

### 1.1 Latar Belakang
SDLCraft saat ini telah memiliki fondasi teknis dan struktur materi yang kuat (React 18, TypeScript strict, Tailwind CSS, Framer Motion, Web Audio API, dan HTML5 Canvas Badge Export) untuk membantu mahasiswa Sistem Informasi mempelajari 7 fase SDLC, membandingkan model Waterfall vs Agile, serta menguji pemahaman lewat kuis studi kasus.

Berdasarkan hasil tinjauan pedagogis, UX, aksesibilitas, dan asesmen pada `feedback-indonesia.md`, terdapat sejumlah celah antara pengalaman belajar saat ini dengan standar platform EdTech modern untuk pendidikan tinggi. Dokumen ini menerjemahkan seluruh rekomendasi tersebut menjadi spesifikasi kebutuhan produk yang terukur, terprioritas, dan siap dieksekusi oleh tim pengembang.

### 1.2 Tujuan Produk (Product Goals)
1. Memperjelas Kontrak Belajar (Pedagogical Clarity): Menyajikan tujuan pembelajaran tingkat aplikasi secara eksplisit dan jalur belajar (scaffolding) yang terarah.
2. Meningkatkan Retensi & Metakognisi: Mengubah kuis dan latihan dari sekadar binary check menjadi loop umpan balik eksplanatif, spaced repetition, pemetaan kompetensi, dan refleksi.
3. Menjamin Inklusivitas & Mobile-First Experience: Memenuhi standar WCAG 2.1 AA dan mengoptimalkan keterbacaan serta kenyamanan interaksi pada perangkat mobile (`< 360px` hingga `428px`).
4. Menjaga Keberlanjutan Progres Pengguna: Mencegah kehilangan data belajar melalui manajemen sesi 30 hari, ekspor/impor progres, serta kesiapan sinkronisasi cloud di fase jangka panjang.

### 1.3 Metrik Keberhasilan (Success Metrics / KPIs)
| Kategori | Metrik | Baseline Saat Ini | Target Pasca-Rilis (Fase 2) |
|---|---|---|---|
| Engagement | Bounce rate di Hero Section | Belum diukur | Turun >= 20% setelah penambahan Learning Outcomes & FTUE |
| Learning Completion | % pengguna yang menandai >= 5/7 fase paham sebelum kuis | Belum diukur | >= 60% pengguna aktif |
| Assessment Mastery | Rata-rata peningkatan skor antara percobaan ke-1 dan ke-2 | Belum diukur | Kenaikan >= 15 poin persentase |
| Accessibility | Skor audit otomatis (axe / Lighthouse Accessibility) | Belum diaudit penuh | >= 95 / 100 (0 pelanggaran kontras WCAG AA) |
| Mobile Usability | Zero horizontal overflow pada viewport `320px-375px` | Belum terverifikasi | 100% komponen bebas overflow |
| Performance UX | Perceived load time section lazy-loaded (`ModelComparison`, `QuizSection`) | Spinner `Loader2` generik | Transisi skeleton < 300ms tanpa layout shift (CLS < 0.1) |

---

## 2. Audit Kondisi Codebase Saat Ini (Baseline Gap Analysis)

Sebelum implementasi, tim developer perlu mengetahui status item feedback terhadap kondisi aktual repositori saat ini agar tidak terjadi duplikasi pekerjaan:

| Area Feedback | Kondisi Aktual di Codebase | Status Gap |
|---|---|---|
| `<html lang="id">` (`index.html`) | Sudah terpasang `lang="id"` | Sudah Ada - pertahankan & tambah `lang="en"` inline bila diperlukan untuk istilah Inggris |
| `aria-live="polite"` pada feedback kuis | Sudah ada di `src/components/quiz/FeedbackCard.tsx` (`role="status" aria-live="polite"`) | Parsial - perlu diperluas ke status tab, toast validasi, dan hasil latihan fase |
| Error Boundary | Sudah ada `src/components/ErrorBoundary.tsx` membungkus root `App.tsx` | Parsial - perlu fallback UI per-section + tombol pemulihan/reset state `localStorage` |
| Progressive Disclosure di Feedback Kuis | `FeedbackCard.tsx` sudah mendukung `showSolution` & `hint` | Parsial - saat ini tombol "Lihat kunci & pembahasan" tidak memberi opsi coba ulang (re-attempt) sebelum solusi dibuka |
| Latihan Aplikasi per Fase | `src/data/learningOutcomes.ts` & `SdlcRoadmap.tsx` berlabel "Catatan Jawabanmu (Opsional)" dan tombol "Lihat contoh jawaban" dapat langsung diklik meski textarea kosong | Parsial - wajib ubah menjadi non-opsional (gating tombol), tampilkan `%` akurasi kesesuaian di samping tombol, validasi konsep kunci, dan pertanyaan reflektif akhir fase |
| Jumlah Soal Kuis & Tipe Soal | `src/data/quizData.ts` saat ini berisi 11 soal pilihan ganda tunggal (catatan: `feedback-indonesia.md` menyebut angka 20 sebagai target/asumsi) | Gap Besar - perlu ekspansi ke 20 soal berjenjang (Bloom) + variasi SATA & Matching |
| Badge Thresholds | `src/utils/scoreBadge.ts` membagi `<60`, `60-69`, `70-85` (System Analyst), `>85` (Lead Solution Architect) | Gap - rentang lulus 70-85% perlu dipecah lebih granular (Emerging / Proficient / Distinguished) |
| Overall Learning Outcomes di Hero | `HeroSection` (`src/App.tsx`) belum menampilkan 3-5 capaian pembelajaran tingkat aplikasi | Belum Ada |
| Onboarding / FTUE 3-4 Slide | Belum ada modal/overlay panduan pengguna baru | Belum Ada |
| Breadcrumb & Global Linear Progress Bar | Belum ada di header maupun di atas `DetailPanel` | Belum Ada |
| Skill Wheel & Personalized Path | `SummaryScreen.tsx` hanya menampilkan skor total, badge, dan jumlah benar/salah | Belum Ada |
| Spaced Repetition, Glossary Challenge & Flashcards | `src/data/glossary.ts` baru ditampilkan sebagai `<details>` statis per fase | Belum Ada |
| Skeleton Screens, Session Expiry 30 Hari & Export/Import | `App.tsx` memakai `Loader2`; `localStorage` tidak memiliki TTL/ekspor-impor | Belum Ada |

---

## 3. Target Pengguna & Persona Utama

1. Mahasiswa Sistem Informasi (Primary Persona - >70% akses via Mobile): Mengakses materi di sela perkuliahan, butuh alur terstruktur dari konsep ke studi kasus nyata, glosarium cepat, dan kuis untuk persiapan ujian/praktikum.
2. Career Shifter / Junior Tech Talent (Secondary Persona): Mempelajari peran nyata industri (BA, SA, PO, QA, DevOps, DBA) dan konteks proyek modern (termasuk startup & non-profit).
3. Dosen / Fasilitator Mata Kuliah APSI / RPL (Tertiary Persona): Membutuhkan capaian pembelajaran eksplisit, pemetaan kompetensi, serta bukti capaian/ekspor progres mahasiswa.

---

## 4. Peta Prioritas & Roadmap Rilis

Mengacu pada Section 8 `feedback-indonesia.md`, pengembangan dibagi ke dalam 3 rilis bertahap:

- Rilis 1 - Quick Wins (Estimasi: 1-2 Minggu / Sprint 1):
  - `REQ-PED-01`: Overall Learning Outcomes di Hero Section
  - `REQ-A11Y-01`: Audit & Perbaikan Kontras Warna WCAG 2.1 AA
  - `REQ-A11Y-02`: Standardisasi `focus-visible` Ring Global
  - `REQ-A11Y-03`: Perluasan `aria-live` & Audit Atribut Bahasa
  - `REQ-CNT-01`: Standardisasi Panjang Studi Kasus, Executive Summary & Toggle "Baca Selengkapnya"
- Rilis 2 - Medium Term (Estimasi: 1-2 Bulan / Sprint 2-4):
  - `REQ-UX-01`: Onboarding / Tutorial FTUE 3-4 Slide
  - `REQ-UX-02`: Breadcrumb Trail & Global Progress Indicator di Header
  - `REQ-UX-03`: Optimasi Mobile `< 360px` & Touch Target `>= 44px`
  - `REQ-PED-02`: Scaffolding Learning Pathway & Pre-assessment / Soft Prerequisite
  - `REQ-GAM-01`: Rekalibrasi Badge Thresholds (70-79, 80-85, 86-100)
  - `REQ-GAM-02`: Refleksi Metakognitif & Error-Based Learning (Penjelasan Semua Opsi)
  - `REQ-QZ-01`: Feedback Loop Eksplanatif, Progressive Hint + Re-attempt & Spaced Repetition Soal Salah
  - `REQ-QZ-02`: Ekspansi ke 20 Soal Berjenjang Taksonomi Bloom + Tipe Soal SATA & Matching
  - `REQ-QZ-03`: Skill Wheel (5 Kompetensi) & Personalized Learning Path
  - `REQ-CNT-02`: Gating Tombol Contoh Jawaban, Skor Akurasi Kesesuaian (%), Validasi Keyword & Pertanyaan Reflektif per Fase
  - `REQ-CNT-03`: Visual Timeline Studi Kasus & Diversifikasi Konteks/Peran
  - `REQ-TECH-01`: Skeleton Screens & Section-level Error Boundary
  - `REQ-TECH-02`: Session Expiry 30 Hari, Export/Import Progres & Graceful Degradation `localStorage`
- Rilis 3 - Long Term (Estimasi: 3-6 Bulan / Fase Lanjut):
  - `REQ-CNT-04`: Concept Map Interaktif Antar-Fase
  - `REQ-GLS-01`: Term Highlighting Tooltip, Glossary Challenge Mini-Game & Spaced Repetition Flashcards
  - `REQ-QZ-04`: Norm-Referenced Scoring (Benchmark Universitas)
  - `REQ-TECH-03`: Cloud Sync Antar Perangkat (Firebase/Supabase), PWA Offline Support & A/B Testing Badge Tier

---

## 5. Spesifikasi Kebutuhan Fungsional (Functional Requirements)

### A. Desain Pedagogis & Struktur Kurikulum

#### `REQ-PED-01` - Overall Learning Outcomes di Hero Section (Prioritas: P0 / Fase 1)
- User Story: Sebagai mahasiswa baru, saya ingin melihat capaian pembelajaran utama di halaman awal agar saya paham kompetensi apa yang akan saya kuasai setelah menyelesaikan SDLCraft.
- Kebutuhan Fungsional:
  - Tambahkan blok "Apa yang Akan Kamu Kuasai" pada `HeroSection` (`src/App.tsx`) sebelum atau tepat di bawah kartu fitur, berisi 5 capaian pembelajaran terukur:
    1. Menjelaskan alur dan keterkaitan 7 fase SDLC secara runtut.
    2. Mengidentifikasi tanggung jawab peran stakeholder profesional di setiap fase.
    3. Menganalisis studi kasus proyek nyata beserta artefak input-output standarnya.
    4. Memilih model kerja (Waterfall, Agile Scrum, atau Hybrid) berdasarkan karakteristik proyek.
    5. Menyelesaikan skenario evaluasi kuis dengan skor kelulusan minimal 70%.
  - Desain harus ringkas pada mobile (dapat berupa daftar poin kompak atau accordion yang terbuka default di desktop dan collapsible di mobile kecil agar CTA utama tetap above-the-fold).
- Acceptance Criteria:
  - [ ] 5 poin capaian pembelajaran tampil jelas di `HeroSection` dengan kontras teks memenuhi WCAG AA.
  - [ ] Pada layar mobile `375x667`, tombol CTA "Mulai Jelajahi Alur" tetap terlihat tanpa perlu scroll berlebihan.

#### `REQ-PED-02` - Scaffolding, Learning Pathway & Pre-Assessment Mode (Prioritas: P1 / Fase 2)
- User Story: Sebagai pembelajar pemula, saya ingin diarahkan mengikuti alur bertahap dari pemahaman fase ke kuis agar tidak merasa kewalahan saat langsung mengerjakan soal studi kasus.
- Kebutuhan Fungsional:
  - Visualisasi alur belajar (Learning Pathway Banner) di awal bagian Roadmap: `1. Jelajahi 7 Fase` -> `2. Tandai Paham & Latihan` -> `3. Simulasi Model` -> `4. Kuis Kompetensi`.
  - Soft Prerequisite / Pre-Assessment Check: Jika pengguna menekan tombol "Langsung Coba Kuis" (di Hero) atau mulai kuis ketika jumlah fase yang ditandai paham `< 7` (`sdlc_learned_phases.length < 7`):
    - Tampilkan dialog/banner konfirmasi non-blocking: "Kamu baru menandai X dari 7 fase paham. Ingin tetap lanjut sebagai Pre-Assessment (uji kemampuan awal) atau selesaikan materi fase yang belum dipahami?"
    - Sediakan 2 aksi: "Lanjut sebagai Pre-Assessment" (menandai sesi kuis dengan flag `mode: "pre-assessment"` sehingga hasil akhir memetakan fase yang perlu dipelajari) dan "Pelajari Fase Belum Paham" (mengarahkan ke fase pertama yang belum ditandai).
  - Tambahkan visual Progress Tracker Siklus Keseluruhan (menggabungkan: Fase Dipahami `X/7`, Simulasi Model Selesai `0/1`, dan Kuis Lulus `0/1`).
- Acceptance Criteria:
  - [ ] Pengguna tidak diblokir secara keras (hard lock), namun mendapat panduan jelas saat melewati fase materi.
  - [ ] Mode `pre-assessment` tercatat di state kuis dan menampilkan pesan diagnostik pada `SummaryScreen`.

---

### B. User Experience & Flow

#### `REQ-UX-01` - Onboarding / First-Time User Experience (FTUE) (Prioritas: P1 / Fase 2)
- User Story: Sebagai pengguna pertama kali, saya ingin mendapatkan panduan singkat interaktif agar langsung memahami cara kerja roadmap, tab detail fase, fitur "Tandai Paham", dan kuis.
- Kebutuhan Fungsional:
  - Buat komponen `OnboardingModal` (muncul otomatis saat `localStorage.getItem("sdlc_onboarding_done") !== "true"` setelah render awal).
  - Terdiri dari 4 slide ringkas:
    - Slide 1: Navigasi Roadmap 7 Fase - klik kartu fase untuk membaca alur dari Planning hingga Maintenance.
    - Slide 2: Bedah Detail Fase - gunakan 5 tab (Tujuan, Peran, Artefak, Studi Kasus, Latihan) untuk memahami praktik industri.
    - Slide 3: Fitur "Tandai Paham" - catat kemajuan belajarmu secara otomatis dan pantau progress bar.
    - Slide 4: Simulator & Kuis Studi Kasus - uji insting analis, dapatkan pembahasan mendalam, dan klaim badge IG Story.
  - Sediakan tombol "Lewati Tutorial" (Skip) di setiap slide, tombol "Lanjut / Sebelumnya", indikator titik (step dots), serta dukungan tombol `Escape` untuk menutup.
  - Tambahkan tombol/ikon "Panduan" (`?`) di Navbar atau Footer untuk membuka kembali tutorial kapan saja.
- Acceptance Criteria:
  - [ ] Modal muncul hanya pada kunjungan pertama (tersimpan di `sdlc_onboarding_done`).
  - [ ] Klik "Lewati Tutorial" atau selesai di slide 4 langsung menutup modal dan menyimpan status agar tidak muncul lagi saat refresh.
  - [ ] Dapat diakses via keyboard (`Tab`, `Enter`, `ArrowLeft/Right`, `Escape`) dengan focus trap aktif selama modal terbuka.

#### `REQ-UX-02` - Breadcrumb Trail & Global Linear Progress Indicator (Prioritas: P1 / Fase 2)
- User Story: Sebagai mahasiswa yang sedang mendalami satu fase, saya ingin selalu tahu di fase mana saya berada dan sejauh mana progres belajar keseluruhan saya.
- Kebutuhan Fungsional:
  - Global Linear Progress Bar di Header (`Navbar`): Tambahkan strip progress tipis (`h-1` atau `h-1.5`) tepat di bagian bawah `<header>` yang merepresentasikan persentase kemajuan fase (`learnedPhases.size / 7 * 100%`) beserta label ringkas di desktop/mobile (`X/7 Fase`).
  - Breadcrumb Trail di Atas `DetailPanel` (`SdlcRoadmap.tsx`): Tampilkan navigasi hierarkis dinamis:
    `Beranda > Fase {phase.number}: {phase.name} > {activeTabLabel}`
    di mana klik `Beranda` menggulir ke Hero/Roadmap atas dan klik `Fase X` menggulir ke kartu fase.
- Acceptance Criteria:
  - [ ] Progress bar di header ter-update real-time setiap tombol "Tandai Paham" ditekan.
  - [ ] Breadcrumb berubah sinkron saat pengguna berpindah fase atau berpindah tab di `DetailPanel`.

#### `REQ-UX-03` - Optimasi Mobile Experience (`< 360px`) (Prioritas: P1 / Fase 2)
- User Story: Sebagai pengguna smartphone berlayar kecil, saya ingin membaca detail fase dan menekan tombol tab maupun "Tandai Paham" dengan mudah tanpa teks terpotong atau harus zoom out.
- Kebutuhan Fungsional:
  - Uji dan perbaiki layout `DetailPanel`, `PhaseCard` grid, `ModelMatcher`, dan `QuizSection` pada lebar viewport `320px` dan `360px`.
  - Pada daftar tab `DetailPanel`, tambahkan fade/scroll-cue kanan-kiri pada `overflow-x-auto` agar pengguna sadar tab dapat digeser horizontal, serta pastikan scroll otomatis menempatkan tab aktif ke dalam viewport (`scrollIntoView({ inline: "center" })`).
  - Pastikan semua target sentuh utama (tab detail, tombol "Tandai Paham", tombol "Berikutnya", opsi kuis) memiliki ukuran area sentuh minimal `44px x 44px` (`min-h-[44px]`).
  - Pastikan tidak ada elemen dengan `whitespace-nowrap` yang menyebabkan container melebar melebihi `100vw`.
- Acceptance Criteria:
  - [ ] Tidak ada horizontal page scrollbar (`document.documentElement.scrollWidth <= window.innerWidth`) pada viewport `320px`, `360px`, dan `375px`.
  - [ ] Seluruh tombol aksi utama memiliki height >= 44px pada breakpoint mobile.

---

### C. Desain Interaksi, Gamifikasi & Feedback Loop

#### `REQ-GAM-01` - Rekalibrasi Badge Thresholds (Prioritas: P1 / Fase 2)
- User Story: Sebagai peserta kuis yang lulus, saya ingin tingkatan predikat yang lebih spesifik antara skor pas-pasan dan skor tinggi agar motivasi belajar lebih terarah.
- Kebutuhan Fungsional:
  - Pertahankan `PASS_SCORE = 70` di `src/utils/scoreBadge.ts`, namun perbarui pemetaan tier lulus dari satu kategori lebar (`70-85%`) menjadi tiga tingkat pencapaian yang lebih granular:
    - `< 60%`: Junior Analyst - "Perlu penguatan konsep dasar" (`passed: false`)
    - `60-69%`: Associate Analyst (atau System Analyst - Progres Baik, Belum Lulus) (`passed: false`)
    - `70-79%`: System Analyst (Emerging) - "Lulus - Fondasi alur SDLC terbentuk" (`passed: true`)
    - `80-85%`: System Analyst (Proficient) - "Lulus - Analisis skenario matang" (`passed: true`)
    - `86-100%`: Lead Solution Architect (Distinguished) - "Penguasaan arsitektur tingkat tinggi" (`passed: true`)
  - Sinkronkan label tier baru ke `SummaryScreen.tsx`, `canvasBadge.ts` (PNG Instagram Story 1080x1920), serta perbarui unit test `scoreBadge.test.ts` dan `canvasBadge.test.ts`.
- Acceptance Criteria:
  - [ ] Skor 75%, 82%, dan 90% menghasilkan sub-tier/label yang berbeda dan konsisten antara layar hasil dan gambar PNG unduhan.
  - [ ] Seluruh unit test pada `scoreBadge.test.ts` dan `canvasBadge.test.ts` lulus 100%.

#### `REQ-GAM-02` - Refleksi Metakognitif & Error-Based Learning (Prioritas: P1 / Fase 2)
- User Story: Sebagai mahasiswa, saya ingin memahami bukan hanya mengapa jawaban pilihan saya salah, tetapi juga mengapa opsi lain kurang tepat, serta merefleksikan kesulitan saya setelah kuis.
- Kebutuhan Fungsional:
  - Error-Based Learning (`FeedbackCard.tsx`): Tambahkan accordion/tautan ringkas "Lihat alasan kesalahan opsi lainnya" di dalam `FeedbackCard` (ketika jawaban sudah selesai dinilai) yang merender `wrongExplanations` untuk semua opsi salah selain kunci jawaban.
  - Reflection Prompt Pasca-Kuis (`SummaryScreen.tsx`): Tambahkan kartu refleksi singkat sebelum/di bawah CTA review:
    - Pertanyaan: "Dari kuis ini, bagian atau konsep apa yang paling menantang bagi Anda?" (pilihan cepat chip seperti "Menentukan Artefak", "Manajemen Konflik/Scope", "Normalisasi & Desain", "Testing & Deployment", "Pemilihan Model" + input teks bebas opsional).
    - Simpan refleksi terakhir di `localStorage` (`sdlc_quiz_reflections`) agar dapat direview kembali atau diekspor.
- Acceptance Criteria:
  - [ ] Pengguna dapat membaca analisis kesalahan seluruh opsi pengecoh pada soal yang telah dijawab.
  - [ ] Pengguna dapat memilih/mengisi refleksi pasca-kuis dan mendapat konfirmasi tersimpan (`aria-live="polite"`).

#### `REQ-QZ-01` - Progressive Disclosure Re-Attempt & Spaced Repetition Soal Salah (Prioritas: P1 / Fase 2)
- User Story: Sebagai pembelajar, saya ingin diberi petunjuk bertahap untuk mencoba lagi saat salah menjawab, dan melihat soal yang pernah saya salah muncul kembali di sesi berikutnya agar ingatan saya kuat.
- Kebutuhan Fungsional:
  - Progressive Disclosure & Re-Attempt (`quizReducer.ts` & `FeedbackCard.tsx`):
    - Ketika jawaban pertama salah, sistem menampilkan Hint (`Petunjuk`) terlebih dahulu tanpa langsung membocorkan kunci jawaban.
    - Pengguna diberi 2 opsi: "Coba Jawab Lagi" (membuka kesempatan memilih ulang 1x; skor tetap dihitung adil berdasarkan percobaan pertama `firstAttemptCorrect` agar integritas evaluasi terjaga) atau "Lihat Kunci & Pembahasan".
  - Spaced Repetition Engine (`sdlc_question_history`):
    - Catat statistik per `questionId` di `localStorage`: `{ attempts, wrongCount, lastWrongAt, masteryStreak }`.
    - Pada sesi kuis berikutnya (atau mode khusus "Latihan Soal Lemah" di layar awal kuis), prioritaskan/urutkan soal dengan `wrongCount > 0` dan `masteryStreak < 2` lebih awal atau tampilkan badge "Perlu Diulang" pada soal yang pernah salah.
- Acceptance Criteria:
  - [ ] Menjawab salah memunculkan Hint dan tombol "Coba Jawab Lagi" sebelum solusi akhir terlihat.
  - [ ] Skor akhir kuis tetap dihitung berdasarkan percobaan pertama (`firstAttempt`), sedangkan percobaan kedua berfungsi untuk penguatan pemahaman.
  - [ ] Soal yang salah di sesi N mendapatkan prioritas kemunculan di sesi N+1 atau tersedia lewat tombol "Ulangi Soal yang Pernah Salah".

---

### D. Aksesibilitas & Inklusivitas (WCAG 2.1 AA)

#### `REQ-A11Y-01` - Audit & Perbaikan Kontras Warna (Prioritas: P0 / Fase 1)
- Kebutuhan Fungsional:
  - Lakukan audit kontras seluruh kombinasi warna di aplikasi menggunakan `axe-core` / WAVE / Lighthouse:
    - Periksa teks berwarna kuning (`text-brand-yellow`) di atas latar terang (`bg-slate-50`, `bg-white`, `bg-amber-50`) - pastikan teks di atas `brand-yellow` selalu menggunakan `text-slate-900` (`#0F172A`, rasio > 12:1), dan jangan gunakan `text-brand-yellow` di atas latar putih/terang.
    - Periksa teks sekunder (`text-slate-400`, `text-slate-500`) di `HeroSection`, `SectionFallback`, dan `DetailPanel`; naikkan minimal ke `text-slate-600` (`#475569`) di atas `#FFFFFF`/`#F8FAFC` untuk memenuhi rasio minimal 4.5:1.
- Acceptance Criteria:
  - [ ] Seluruh halaman lolos pemeriksaan kontras otomatis `axe` tanpa error Color Contrast (< 4.5:1 teks normal, < 3:1 UI/teks besar).

#### `REQ-A11Y-02` - Focus Visible States untuk Navigasi Keyboard (Prioritas: P0 / Fase 1)
- Kebutuhan Fungsional:
  - Definisikan rule global pada `src/index.css` untuk `:focus-visible` di semua elemen interaktif (`button`, `a`, `input`, `textarea`, `select`, `summary`, `[tabindex]`):
    - Gunakan ring kontras tinggi yang sesuai desain neobrutalism (misalnya `outline: 3px solid #0F172A; outline-offset: 2px;` pada latar terang, atau `#FFC908` pada latar gelap `#0F172A`), dan hapus penggunaan `focus:outline-none` yang tidak diganti dengan `focus-visible:ring-*`.
- Acceptance Criteria:
  - [ ] Navigasi penuh hanya dengan `Tab` / `Shift+Tab` memperlihatkan indikator fokus yang jelas di setiap kontrol interaktif dari Navbar hingga Footer.

#### `REQ-A11Y-03` - Perluasan ARIA Live Regions & Semantik Bahasa (Prioritas: P0 / Fase 1)
- Kebutuhan Fungsional:
  - Pertahankan `role="status" aria-live="polite"` pada `FeedbackCard.tsx` dan `<html lang="id">` pada `index.html`.
  - Tambahkan `aria-live="polite"` untuk:
    - Notifikasi perubahan status "Tandai Paham" di `SdlcRoadmap.tsx` (mis. "Fase 1 Planning ditandai paham. Total 1 dari 7 fase.").
    - Feedback validasi jawaban latihan di tab `Latihan`.
    - Pesan error validasi input nama di `QuizSection.tsx`.
  - Pastikan animasi dekoratif (seperti cincin orbit pada `AgileVisualization.tsx`) memiliki `aria-hidden="true"` dan menghormati `prefers-reduced-motion: reduce` di CSS.
- Acceptance Criteria:
  - [ ] Pengujian screen reader (NVDA / VoiceOver) mengumumkan hasil jawaban kuis, perubahan status paham, dan error form secara otomatis.

#### `REQ-CNT-03` - Diversifikasi Representasi Kasus & Peran (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Perluas konteks studi kasus (`src/data/sdlcData.ts`) atau tambahkan studi kasus alternatif agar tidak hanya berfokus pada RS/Universitas/Pemda, melainkan mencakup:
    - Startup Tech / Fintech
    - Non-Profit / Organisasi Sosial
    - Proyek Lingkungan / Agritech / Green Tech
  - Tambahkan peran non-tradisional yang relevan di fase terkait:
    - Design Thinking Facilitator (Fase Planning/Analysis)
    - Citizen Developer (Fase Design/Development - konteks low-code/internal tools)
    - Community Manager (Fase Deployment/Maintenance - feedback loop pengguna & rilis publik)
- Acceptance Criteria:
  - [ ] Minimal 3 fase memiliki studi kasus di domain startup/non-profit/lingkungan dan minimal 3 peran non-tradisional terdokumentasi di tab `Peran SI`.

---

### E. Desain Konten & Material Pembelajaran

#### `REQ-CNT-01` - Standardisasi Panjang Studi Kasus & Executive Summary (Prioritas: P0 / Fase 1)
- User Story: Sebagai pembaca cepat di perangkat mobile, saya ingin melihat ringkasan 2-3 kalimat di awal studi kasus sebelum memilih membaca cerita lengkapnya.
- Kebutuhan Fungsional:
  - Perbarui interface `SdlcCaseStudy` (`src/data/sdlcData.ts`):
    ```ts
    export interface SdlcCaseStudy {
      projectName: string;
      domainTag?: string; // mis. "Healthcare", "EdTech", "Non-Profit", "GreenTech"
      executiveSummary: string; // 2-3 kalimat ringkasan inti & hasil kunci
      description: string; // Ditargetkan ~200-250 kata
      highlight: string;
      timeline?: { stage: string; duration: string; milestone: string }[]; // Fase 2
    }
    ```
  - Di `DetailPanel` tab `Studi Kasus` (`SdlcRoadmap.tsx`):
    - Tampilkan Executive Summary dan Output Kunci langsung di atas.
    - Bila `description` melebihi ~150 kata (atau > 3 baris di mobile), tampilkan tombol toggle "Baca Cerita Lengkap / Ringkas" (`aria-expanded`) agar panjang kartu seragam antar-fase.
- Acceptance Criteria:
  - [ ] Setiap dari 7 fase memiliki `executiveSummary` 2-3 kalimat dan `description` terkurasi di kisaran 200-250 kata.
  - [ ] Toggle "Baca Selengkapnya" bekerja mulus pada desktop dan mobile.

#### `REQ-CNT-02` - Gating Contoh Jawaban, Skor Akurasi Kesesuaian (%), Validasi Konsep & Refleksi per Fase (Prioritas: P1 / Fase 2)
- User Story: Sebagai pembelajar sekaligus stakeholder produk, saya ingin tombol "Lihat contoh jawaban" terkunci sebelum saya menuliskan catatan jawaban saya sendiri, dan setelah saya mengisinya saya langsung melihat persentase akurasi kesesuaian jawaban saya dengan contoh jawaban di samping tombol tersebut.
- Kebutuhan Fungsional:
  - Label & Input Wajib Diisi (`SdlcRoadmap.tsx` tab `Latihan`):
    - Hapus teks `(OPSIONAL)` pada label textarea dari "Catatan Jawabanmu (Opsional)" menjadi "Catatan Jawabanmu" (bersifat wajib untuk membuka contoh jawaban).
    - Tetapkan batas minimal pengisian yang wajar agar tidak lolos hanya dengan spasi/1 huruf, yaitu minimal 15 karakter non-spasi dan minimal 3 kata (`isPracticeDraftValid`).
  - Gating Tombol "Lihat contoh jawaban":
    - Sebelum `practiceDraft` memenuhi syarat minimal, tombol "Lihat contoh jawaban" berada pada state terkunci (`disabled` / `aria-disabled="true"`) dengan styling visual disabled (mis. ikon gembok/lock + warna muted kontras aman) serta teks petunjuk di bawahnya ("Tuliskan catatan jawabanmu minimal 15 karakter (3 kata) untuk membuka contoh jawaban.").
    - Setelah `practiceDraft` memenuhi syarat minimal, barulah tombol "Lihat contoh jawaban" terbuka (enabled) dan dapat diklik untuk menampilkan blok contoh jawaban.
    - Jika pengguna kembali mengedit/menghapus `practiceDraft` hingga di bawah syarat minimal, `showPracticeAnswer` otomatis di-reset ke `false` dan tombol kembali terkunci.
  - Badge Persentase Akurasi Kesesuaian (`%`) di Samping Tombol:
    - Saat `practiceDraft` telah memenuhi syarat minimal (sehingga tombol "Lihat contoh jawaban" terbuka), tampilkan indikator/badge persentase akurasi kesesuaian tepat di samping tombol "Lihat contoh jawaban" (gunakan `flex flex-wrap items-center gap-3` agar tetap rapi pada layar mobile `< 360px`), misalnya: `Akurasi kesesuaian: 78%`.
    - Perbarui `practiceByPhase` (`src/data/learningOutcomes.ts`) dengan properti:
      - `requiredConcepts`: array kelompok keyword/sinonim (mis. `[["roi", "payback", "finansial", "biaya"], ["teknis", "infrastruktur", "tim"], ["operasional", "regulasi", "sponsor", "scope"]]`).
      - `reflectionPrompt`: pertanyaan reflektif akhir fase, contoh: "Berapa menit Anda perkirakan untuk menyelesaikan fase ini di proyek nyata? Apa kendala utama yang Anda bayangkan?".
    - Buat utilitas murni `src/utils/practiceValidator.ts` untuk menghitung skor akurasi kesesuaian (`0%-100%`) secara deterministik tanpa backend:
      - Kombinasi berbobot antara cakupan konsep kunci (`requiredConcepts`, bobot 70%) dan kesamaan token kata bermakna terhadap `expectedAnswer` setelah normalisasi huruf & stopword removal Bahasa Indonesia (bobot 30%), dibulatkan (`Math.round`) ke rentang `0-100`.
      - Sertakan status kategori aksesibel pada badge (`< 40%`: Perlu Dilengkapi, `40%-69%`: Cukup Sesuai, `>= 70%`: Sangat Sesuai) beserta rincian poin konsep mana yang sudah tercakup dan belum tercakup (`aria-live="polite"`) ketika contoh jawaban dibuka.
  - Persistensi Catatan Jawaban & Refleksi di `localStorage`:
    - Simpan `practiceDraft` secara otomatis per fase (`Record<SdlcPhaseId, string>`) ke `localStorage` pada key `sdlc_practice_drafts` melalui helper aman `progressStorage.ts` (dengan fallback in-memory bila penyimpanan browser penuh/diblokir).
    - Saat pengguna berpindah antar-fase, menutup lalu membuka ulang panel detail, atau me-refresh halaman browser, catatan jawaban di masing-masing fase tetap tersimpan dan langsung dimuat kembali, sehingga status terbukanya tombol "Lihat contoh jawaban" beserta badge persentase akurasi tetap terjaga.
    - Simpan juga jawaban Refleksi Fase (`reflectionPrompt`) di bagian bawah tab `Latihan` ke `localStorage` (`sdlc_phase_reflections`).
- Acceptance Criteria:
  - [ ] Label pada tab `Latihan` tampil sebagai "Catatan Jawabanmu" tanpa tulisan `(Opsional)`.
  - [ ] Tombol "Lihat contoh jawaban" tidak dapat diklik (`disabled`) saat `practiceDraft` kosong atau belum memenuhi syarat minimal, dan otomatis terbuka setelah catatan jawaban terisi valid.
  - [ ] Tepat di samping tombol "Lihat contoh jawaban" muncul badge persentase akurasi kesesuaian (`0%-100%`) antara catatan jawaban user dengan contoh jawaban/konsep kunci.
  - [ ] Menghapus teks catatan hingga di bawah syarat minimal otomatis menutup kembali contoh jawaban dan mengunci tombol.
  - [ ] Catatan jawaban per fase tersimpan di `localStorage` (`sdlc_practice_drafts`) sehingga tidak hilang saat berpindah fase maupun setelah browser di-refresh.
  - [ ] Pertanyaan reflektif tampil di akhir setiap fase dan refleksi tersimpan permanen di `localStorage` (`sdlc_phase_reflections`).

#### `REQ-CNT-03B` - Visual Timeline Studi Kasus (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Render data `caseStudy.timeline` sebagai visual timeline horizontal (desktop) / vertikal (mobile) di dalam tab `Studi Kasus` yang memperlihatkan titik awal proyek, aktivitas puncak fase, hingga deliverable final beserta estimasi durasi.
- Acceptance Criteria:
  - [ ] Setiap fase menampilkan minimal 3-4 milestone timeline proyek secara responsif.

#### `REQ-CNT-04` - Concept Map Hubungan Antar-Fase (Prioritas: P2 / Fase 3)
- Kebutuhan Fungsional:
  - Buat komponen visual interaktif `SdlcConceptMap` di bagian akhir `SdlcRoadmap` (dapat diakses melalui tab/tombol "Lihat Peta Konsep SDLC" atau otomatis di-highlight saat `7/7` fase dipahami).
  - Memetakan bagaimana Output Artefak Fase N menjadi Input Dokumen Fase N+1 (termasuk feedback loop Maintenance -> Planning/Analysis dan siklus iteratif Agile).
  - Klik node pada Concept Map langsung membuka `DetailPanel` fase terkait.

#### `REQ-GLS-01` - Term Highlighting, Glossary Challenge Mini-Game & Flashcards (Prioritas: P2 / Fase 3)
- Kebutuhan Fungsional:
  - Term Highlighting Tooltip: Utilitas parser teks aman (tanpa `dangerouslySetInnerHTML`) yang mendeteksi istilah dari `glossary.ts` di dalam `objective` dan `caseStudy.description`, lalu merender tombol istilah interaktif dengan tooltip definisi singkat saat hover/focus/tap.
  - Glossary Challenge Mini-Game: Tab atau modal ringan yang dapat diakses dari Navbar/Roadmap berisi mode kuis kilat 5 istilah acak (tebak definisi atau tebak istilah) dengan timer opsional & skor streak.
  - Spaced Repetition Flashcards: Kartu flip interaktif per istilah dengan 3 tombol penguasaan ("Ulangi", "Ragu", "Sudah Hafal") yang dijadwalkan ulang di `localStorage` (`sdlc_glossary_srs`).

---

### F. Assessment, Kompetensi & Kuis

#### `REQ-QZ-02` - Ekspansi 20 Soal Berjenjang (Bloom) & Variasi Tipe Soal (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Ekspansi `src/data/quizData.ts` dari 11 soal menjadi 20 soal terstruktur dengan progresi kesulitan:
    - Nomor 1-5: Mudah (Mengingat / C1)
    - Nomor 6-10: Menengah (Memahami / C2)
    - Nomor 11-15: Sulit (Mengaplikasikan / C3)
    - Nomor 16-20: Sangat Sulit (Menganalisis & Mengevaluasi / C4-C5)
  - Tambahkan variasi tipe soal selain `single-choice`:
    - SATA (Select All That Apply): Minimal 2-3 soal skenario di mana pengguna harus memilih semua tindakan yang tepat (checklist dengan tombol "Kunci Jawaban").
    - Matching Question: Minimal 1-2 soal mencocokkan Fase SDLC / Peran dengan Artefak atau Studi Kasus terkait.
  - Perketat standar penulisan distractor: setiap pilihan salah wajib realistis (plausible) dan memiliki penjelasan spesifik di `wrongExplanations`.
  - Perbarui `quizReducer.ts` dan `quizData.test.ts` untuk menangani tipe `single-choice`, `sata`, dan `matching` dengan validasi skor parsial atau eksak yang terdokumentasi jelas.
- Acceptance Criteria:
  - [ ] Terdapat tepat 20 soal dengan label `difficulty: "easy" | "medium" | "hard" | "expert"` dan `competency` masing-masing.
  - [ ] Minimal terdapat soal bertipe `sata` dan `matching` yang dapat dioperasikan penuh via mouse, touch, dan keyboard.
  - [ ] `quizData.test.ts` memvalidasi kelengkapan `hint`, `explanation`, `wrongExplanations`, `difficulty`, dan `competency` untuk semua 20 soal.

#### `REQ-QZ-03` - Skill Wheel (5 Kompetensi) & Personalized Learning Path (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Petakan setiap soal kuis ke salah satu dari 5 Kompetensi Utama (`CompetencyKey`):
    1. `Requirements Elicitation`
    2. `System Design`
    3. `Quality Assurance`
    4. `Project Management`
    5. `Documentation`
  - Skill Wheel (Radar Chart): Buat komponen SVG ringan (tanpa perlu library chart berat demi menjaga bundle size Vite tetap kecil) pada `SummaryScreen.tsx` yang memvisualisasikan persentase penguasaan pada 5 sumbu kompetensi tersebut.
  - Personalized Learning Path: Hitung fase dan kompetensi dengan akurasi terendah (`< 70%`), lalu tampilkan kartu rekomendasi "Langkah Belajar Berikutnya": daftar fase SDLC spesifik yang disarankan untuk dibuka ulang dengan tombol langsung "Pelajari Ulang Fase X".
- Acceptance Criteria:
  - [ ] `SummaryScreen` menampilkan grafik radar 5 kompetensi yang akurat sesuai jawaban sesi kuis (dan memiliki fallback tabel teks aksesibel untuk screen reader).
  - [ ] Rekomendasi fase revisit muncul otomatis jika ada fase/kompetensi dengan skor `< 70%`.

#### `REQ-QZ-04` - Norm-Referenced Scoring (Prioritas: P2 / Fase 3)
- Kebutuhan Fungsional:
  - Tampilkan perbandingan skor pengguna terhadap rata-rata benchmark mahasiswa Sistem Informasi (baru diaktifkan ketika backend agregasi anonim tersedia pada Rilis 3; jika offline/tanpa data agregat, tampilkan benchmark target kurikulum universitas secara transparan tanpa data fiktif).

---

### G. Teknis, Performa UX & Manajemen State

#### `REQ-TECH-01` - Skeleton Screens, Lazy Strategy & Error Boundary Konstruktif (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Ganti `SectionFallback` (`src/App.tsx`) dari ikon `Loader2` sederhana menjadi Skeleton Screen khusus yang menyerupai layout `ModelComparison` dan `QuizSection` lengkap dengan label progresif (mis. "Menyiapkan Simulator Model SDLC..." / "Menyiapkan Kuis Studi Kasus...").
  - Tambahkan strategi progressive rendering / lazy data hydration untuk `SdlcRoadmap`: prioritaskan render langsung konten Fase 1-3, sementara konten berat Fase 4-7 (timeline visual / concept map) di-render bertahap atau saat tab/fase dipilih.
  - Tingkatkan `src/components/ErrorBoundary.tsx` agar mendukung pembungkusan per-section (section-level boundary) dengan pesan konstruktif, tombol "Coba Muat Ulang Bagian Ini", dan opsi "Reset Cache Lokal Jika Error Berulang" (membersihkan key `sdlc_*` yang korup).
- Acceptance Criteria:
  - [ ] Tidak terjadi Cumulative Layout Shift yang signifikan saat chunk `ModelComparison` dan `QuizSection` selesai dimuat.
  - [ ] Simulasi error render pada satu section tidak merobohkan seluruh halaman aplikasi.

#### `REQ-TECH-02` - State Management, Session Expiry 30 Hari & Export/Import Progress (Prioritas: P1 / Fase 2)
- Kebutuhan Fungsional:
  - Session Expiry (TTL 30 Hari):
    - Tambahkan `lastUpdatedAt: number` (epoch ms) pada payload `sdlc_quiz_session`.
    - Saat inisialisasi `restoreQuizSession`, jika `Date.now() - lastUpdatedAt > 30 * 24 * 60 * 60 * 1000` (30 hari), hapus `sdlc_quiz_session` secara otomatis namun tetap pertahankan `sdlc_best_score`, `sdlc_learned_phases`, `sdlc_practice_drafts`, `sdlc_phase_reflections`, dan `sdlc_user_name`.
  - Export & Import Progress:
    - Sediakan modal/panel "Kelola Progres Belajar" (dapat diakses dari bagian progress tracker atau footer):
      - Export JSON / Salin Kode Progres / Kirim Ringkasan ke Email (`mailto:`): Mengunduh/menyalin paket data terstruktur (`version`, `exportedAt`, `userName`, `learnedPhases`, `bestScore`, `practiceDrafts`, `questionHistory`, `reflections`).
      - Import Progress: Upload file `.json` atau tempel string JSON dengan validasi skema ketat (anti-XSS/korupsi data) sebelum memulihkan state ke `localStorage`.
  - Graceful Degradation `localStorage`:
    - Jika `localStorage.setItem` melempar `QuotaExceededError` atau mode Private Browsing memblokir penyimpanan, fallback ke in-memory state + tampilkan banner non-blocking satu kali: "Penyimpanan browser tidak tersedia; progres sesi ini hanya bertahan hingga tab ditutup. Gunakan Export Progress untuk menyimpan kemajuanmu."
- Acceptance Criteria:
  - [ ] Unit test memverifikasi sesi berumur > 30 hari dibersihkan sementara `bestScore` & `learnedPhases` tetap aman.
  - [ ] Export menghasilkan file `.json` valid; Import dengan JSON tidak valid ditolak dengan pesan error aman tanpa merusak state aktif.
  - [ ] Aplikasi tidak crash jika `localStorage` dinonaktifkan di browser.

#### `REQ-TECH-03` - Cloud Sync, PWA Offline & A/B Testing (Prioritas: P2 / Fase 3)
- Kebutuhan Fungsional:
  - Rancangan integrasi sinkronisasi cloud opsional (mis. Firebase Auth + Firestore atau Supabase) untuk sinkronisasi lintas perangkat berdasarkan akun/kode unik.
  - Konfigurasi PWA (`vite-plugin-pwa` + Service Worker + Web App Manifest) agar mahasiswa tetap bisa membaca 7 fase dan mengerjakan kuis saat koneksi kampus tidak stabil.
  - Feature flag / eksperimen ringan untuk A/B testing variasi desain dan ambang batas badge.

---

## 6. Spesifikasi Data & Dampak Arsitektur File

Berikut pemetaan rencana perubahan pada file sumber di `src/` agar developer dapat langsung membagi task:

| File / Modul | Perubahan Utama yang Dibutuhkan |
|---|---|
| `src/App.tsx` | Tambah 5 Overall Learning Outcomes di `HeroSection`; tambah Global Linear Progress Bar di `Navbar`; tombol pemicu `OnboardingModal`; ganti `SectionFallback` menjadi Skeleton Screens; bungkus section lazy dengan `ErrorBoundary` terisolasi. |
| `src/index.css` & `tailwind.config.js` | Tambah aturan `:focus-visible` global berstandar WCAG 2.1 AA; pastikan utilitas reduce-motion untuk semua animasi CSS. |
| `src/components/SdlcRoadmap.tsx` | Tambah Breadcrumb Trail di atas `DetailPanel`; optimasi tab scroll & touch target `>= 44px` untuk `< 360px`; tambah toggle "Baca Selengkapnya" + `executiveSummary` + visual timeline studi kasus; di tab `Latihan` hapus `(Opsional)` pada "Catatan Jawabanmu", simpan draft per fase di `localStorage` (`sdlc_practice_drafts`), kunci tombol "Lihat contoh jawaban" hingga draft terisi valid, tampilkan badge `%` akurasi kesesuaian di samping tombol, feedback poin konsep, & input refleksi; aria-live status pengumuman progress. |
| `src/components/OnboardingModal.tsx` (Baru) | Komponen modal FTUE 4 slide + skip + keyboard focus trap + persistence `sdlc_onboarding_done`. |
| `src/components/ProgressManagerModal.tsx` (Baru) | UI Export/Import progress JSON + graceful degradation notice bila `localStorage` gagal. |
| `src/components/QuizSection.tsx` & `src/components/quiz/quizReducer.ts` | Soft prerequisite / Pre-assessment dialog; dukungan tipe soal `single-choice`, `sata`, `matching`; re-attempt mode pada jawaban salah pertama; spaced repetition scoring history (`sdlc_question_history`); TTL 30 hari pada `restoreQuizSession`. |
| `src/components/quiz/FeedbackCard.tsx` | Progressive disclosure (Hint -> tombol Coba Jawab Lagi vs Lihat Solusi); expandable analisis seluruh opsi pengecoh (`wrongExplanations`). |
| `src/components/quiz/SummaryScreen.tsx` | Tambah Skill Wheel (SVG radar chart 5 kompetensi), Personalized Learning Path rekomendasi fase, dan Reflection Prompt pasca-kuis. |
| `src/utils/scoreBadge.ts` & `src/utils/canvasBadge.ts` | Rekalibrasi tier kelulusan (`70-79` Emerging, `80-85` Proficient, `86-100` Distinguished) beserta update render badge PNG 1080x1920. |
| `src/data/sdlcData.ts` | Standardisasi `caseStudy` (`executiveSummary`, `description` 200-250 kata, `timeline`, `domainTag`); tambah konteks startup/non-profit/lingkungan & peran non-tradisional. |
| `src/data/learningOutcomes.ts` | Tambah `requiredConcepts` (keyword groups) dan `reflectionPrompt` untuk setiap fase. |
| `src/data/quizData.ts` | Tambah metadata `difficulty` (Bloom C1-C5), `competency` (5 kompetensi), `type` (`single-choice` / `sata` / `matching`), serta ekspansi bank soal dari 11 menjadi 20 soal berkualitas tinggi. |
| `src/utils/progressStorage.ts` (Baru) | Helper terpusat `localStorage` dengan safe wrapper, TTL 30 hari, schema validator Export/Import, dan deteksi fallback in-memory. |
| `src/components/ErrorBoundary.tsx` | Tambah prop `sectionName`, `onResetStorage`, dan fallback UI per-section yang ramah pengguna. |

---

## 7. Non-Functional Requirements (NFR)

1. Performance: Bundle awal (initial JS) tidak membengkak drastis akibat penambahan fitur Fase 2; grafik Skill Wheel dan Skeleton Screen wajib ditulis dengan SVG/CSS murni (tanpa menambah library chart eksternal seperti Chart.js/Recharts).
2. Accessibility: Seluruh fitur baru wajib lulus audit keyboard-only navigation, `eslint-plugin-jsx-a11y` (direkomendasikan ditambahkan ke `.eslintrc.cjs`), serta kontras warna WCAG 2.1 AA (`>= 4.5:1` teks normal).
3. Browser Compatibility & Responsiveness: Mendukung Chrome, Safari iOS, Edge, dan Firefox versi 2 tahun terakhir pada lebar layar `320px` hingga `1440px+`.
4. Quality Gate & Testing: Setiap perubahan logika bisnis (`quizReducer`, `scoreBadge`, `progressStorage`, keyword validator `practice`, `quizData` schema) wajib memiliki unit test Vitest dan lolos `npm run lint` (`--max-warnings 0`), `npm test`, serta `npm run build` di GitHub Actions CI.
5. Privacy & Data Safety: Seluruh data pribadi (nama peserta, refleksi, progres belajar) disimpan secara lokal di perangkat pengguna hingga Fase 3 (Cloud Sync) dirilis dengan persetujuan eksplisit pengguna.

---

## 8. Risiko & Mitigasi

| Risiko | Dampak | Strategi Mitigasi |
|---|---|---|
| Scope Creep & Overload pada Hero/DetailPanel | Halaman terasa terlalu padat, khususnya di layar mobile kecil (`< 360px`). | Gunakan progressive disclosure (accordion/toggle "Baca Selengkapnya", executive summary, FTUE modal yang bisa di-skip). |
| Validasi Keyword Latihan Terlalu Kaku | Jawaban benar mahasiswa dengan sinonim berbeda dianggap "belum sesuai". | Gunakan array kelompok sinonim (`requiredConcepts`), case-insensitive, dan tampilkan feedback bersifat formatif/saran ("Pertimbangkan menambahkan konsep X"), bukan penghakiman mutlak. |
| Perubahan Schema `localStorage` Merusak Sesi Pengguna Lama | Error parsing saat pengguna lama membuka versi baru. | Implementasikan `schemaVersion` pada storage payload + migration/safe fallback di `restoreQuizSession` dan `progressStorage.ts`. |
| Ketidakakuratan Evaluasi Tipe Soal Baru (SATA/Matching) | Bug perhitungan skor atau badge kelulusan. | Tulis test suite komprehensif di `quizReducer.test.ts` sebelum integrasi UI. |

---

## 9. Checklist Siap-Implementasi (Definition of Ready untuk Sprint 1 & 2)

- [ ] Review & sign-off prioritas Rilis 1 (Quick Wins) oleh Product Owner / Lead Developer.
- [ ] Kurasi naskah 5 Overall Learning Outcomes, Executive Summary 7 studi kasus, serta 9 soal tambahan (+ tipe SATA & Matching) oleh tim Konten/Pembelajaran.
- [ ] Audit awal warna pada `tailwind.config.js` dan kelas Tailwind menggunakan WAVE / axe DevTools untuk menyusun daftar token warna yang perlu diperbaiki.
- [ ] Penyiapan task breakdown per modul di GitHub Issues / Project Board berdasarkan kode `REQ-*` di dokumen ini.
