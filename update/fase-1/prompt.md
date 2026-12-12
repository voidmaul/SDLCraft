# Panduan & Kumpulan Prompt Bertahap Pengembangan SDLCraft

Dokumen ini berisi rangkaian prompt siap pakai yang disusun berdasarkan [update-prd.md](./update-prd.md) untuk diberikan secara bertahap kepada AI coding agent lain.

Setiap prompt dibatasi pada satu batch kecil yang terfokus agar perubahan kode tetap bersih, mudah di-review, minim risiko regresi, dan tidak mencampur antar-rilis.

---

## Cara Penggunaan (Workflow Eksekusi)

1. Jalankan secara berurutan dari Prompt 1 hingga Prompt 9 (atau berhenti di Prompt 7 jika target saat ini baru sampai Rilis 2 / Medium Term).
2. Satu prompt = satu sesi/branch/commit. Pastikan AI agent menyelesaikan verifikasi (`npm run lint`, `npm test`, `npm run build`) sebelum lanjut ke prompt berikutnya.
3. Copy-paste isi blok teks di bawah masing-masing judul prompt langsung ke AI coding agent Anda.

| Tahap    | Rilis                | Fokus Utama                                                                           | Requirement Tercakup                                    |
| -------- | -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Prompt 1 | Fase 1 (Quick Wins)  | Learning Outcomes Hero & Standardisasi Studi Kasus                                    | `REQ-PED-01`, `REQ-CNT-01`                              |
| Prompt 2 | Fase 1 (Quick Wins)  | Audit Kontras WCAG 2.1 AA, Focus Visible & ARIA Live                                  | `REQ-A11Y-01`, `REQ-A11Y-02`, `REQ-A11Y-03`             |
| Prompt 3 | Fase 2 (Medium Term) | Storage Wrapper, TTL 30 Hari, Export/Import, Skeleton & ErrorBoundary                 | `REQ-TECH-02`, `REQ-TECH-01`                            |
| Prompt 4 | Fase 2 (Medium Term) | Onboarding FTUE 4-Slide, Breadcrumb, Progress Header & Mobile `< 360px`               | `REQ-UX-01`, `REQ-UX-02`, `REQ-UX-03`                   |
| Prompt 5 | Fase 2 (Medium Term) | Scaffolding Pre-Assessment, Gating & Akurasi (%) Latihan, Timeline & Diversitas Kasus | `REQ-PED-02`, `REQ-CNT-02`, `REQ-CNT-03`, `REQ-CNT-03B` |
| Prompt 6 | Fase 2 (Medium Term) | Ekspansi 20 Soal (Bloom, SATA, Matching) & Spaced Repetition Feedback                 | `REQ-QZ-02`, `REQ-QZ-01`, `REQ-GAM-02`                  |
| Prompt 7 | Fase 2 (Medium Term) | Rekalibrasi Badge, Skill Wheel, Personalized Path & Refleksi Pasca-Kuis               | `REQ-GAM-01`, `REQ-QZ-03`, `REQ-GAM-02`                 |
| Prompt 8 | Fase 3 (Long Term)   | Concept Map Antar-Fase, Term Tooltip, Glossary Challenge & Flashcards                 | `REQ-CNT-04`, `REQ-GLS-01`                              |
| Prompt 9 | Fase 3 (Long Term)   | Cloud Sync Adapter, PWA Offline, A/B Flag & Norm-Referenced Scoring                   | `REQ-TECH-03`, `REQ-QZ-04`                              |

---

## Prompt 1 - Fase 1 (Batch A): Overall Learning Outcomes & Standardisasi Studi Kasus

```text
Kamu berperan sebagai Senior Frontend Engineer (React + TypeScript + Tailwind CSS + Framer Motion) yang mengerjakan proyek SDLCraft.

Baca terlebih dahulu `update-prd.md` bagian REQ-PED-01 dan REQ-CNT-01, lalu baca file sumber terkait:
- `src/App.tsx`
- `src/data/sdlcData.ts`
- `src/components/SdlcRoadmap.tsx`

Tugas kamu HANYA mengerjakan 2 requirement berikut (jangan mengerjakan requirement lain di luar scope ini):
1. REQ-PED-01 - Overall Learning Outcomes di Hero Section (`src/App.tsx`):
   - Tambahkan blok ringkas "Apa yang Akan Kamu Kuasai" di `HeroSection` berisi 5 capaian pembelajaran tingkat aplikasi yang jelas dan terukur sesuai `update-prd.md`.
   - Pastikan tata letak tetap ringkas di layar mobile (`375x667`) agar tombol CTA utama ("Mulai Jelajahi Alur" dan "Langsung Coba Kuis") tetap nyaman diakses tanpa scroll berlebihan (misalnya grid/daftar kompak atau collapsible di mobile kecil).
   - Pertahankan gaya visual neobrutalism SDLCraft (`brand-yellow`, `border-slate-900`, `shadow-neo-sm`).

2. REQ-CNT-01 - Standardisasi Panjang Studi Kasus & Executive Summary (`src/data/sdlcData.ts` & `src/components/SdlcRoadmap.tsx`):
   - Perbarui interface `SdlcCaseStudy` di `src/data/sdlcData.ts` dengan menambahkan field `domainTag?: string` dan `executiveSummary: string` (2-3 kalimat ringkas inti proyek & hasil kunci).
   - Standarisasi panjang `description` seluruh 7 fase pada kisaran ~200-250 kata yang padat dan kontekstual, serta lengkapi `executiveSummary` untuk ketujuh fase.
   - Di tab `Studi Kasus` pada `DetailPanel` (`src/components/SdlcRoadmap.tsx`), tampilkan `executiveSummary` dan `highlight` (Output Kunci) terlebih dahulu, lalu tambahkan tombol toggle "Baca Cerita Lengkap" / "Ringkas Cerita" dengan atribut `aria-expanded` untuk membuka cerita `description` secara penuh.

Quality Gate wajib sebelum selesai:
- Jalankan `npm run lint` (harus 0 warning/error)
- Jalankan `npm test` (semua test harus lulus; tambah/sesuaikan test bila perlu)
- Jalankan `npm run build` (kompilasi TypeScript & Vite build harus sukses)

Laporkan file yang diubah, ringkasan implementasi, dan hasil eksekusi lint/test/build.
```

---

## Prompt 2 - Fase 1 (Batch B): Aksesibilitas WCAG 2.1 AA (Kontras, Focus Visible, ARIA Live)

```text
Kamu berperan sebagai Senior Frontend Engineer dengan spesialisasi Web Accessibility (WCAG 2.1 AA) yang mengerjakan proyek SDLCraft.

Baca terlebih dahulu `update-prd.md` bagian REQ-A11Y-01, REQ-A11Y-02, dan REQ-A11Y-03, serta audit file:
- `src/index.css`
- `tailwind.config.js`
- `src/App.tsx`
- `src/components/SdlcRoadmap.tsx`
- `src/components/ModelComparison.tsx` dan `src/components/comparison/*`
- `src/components/QuizSection.tsx` dan `src/components/quiz/*`

Tugas kamu HANYA mengerjakan 3 requirement aksesibilitas berikut:
1. REQ-A11Y-01 - Audit & Perbaikan Kontras Warna:
   - Periksa seluruh kelas warna teks di atas latar terang (`bg-white`, `bg-slate-50`, `bg-amber-50`, `bg-brand-yellow/20`, dll.).
   - Tingkatkan teks kecil/sekunder yang memakai `text-slate-400` atau `text-slate-500` di atas latar terang ke minimal `text-slate-600` (rasio >= 4.5:1) bila membawa informasi bermakna (label, subjudul, status loading, placeholder/petunjuk).
   - Pastikan tidak ada teks `brand-yellow` (`#FFC908`) di atas latar putih/terang; teks di atas `bg-brand-yellow` harus menggunakan kontras gelap (`text-slate-900`).

2. REQ-A11Y-02 - Standardisasi Focus Visible States:
   - Tambahkan styling `:focus-visible` global yang jelas dan konsisten di `src/index.css` untuk seluruh elemen interaktif (`button`, `a`, `input`, `textarea`, `select`, `summary`, `[tabindex]`).
   - Audit penggunaan `focus:outline-none` di seluruh komponen; ganti atau lengkapi dengan `focus-visible:outline-2 focus-visible:outline-offset-2` (sesuaikan warna ring kontras tinggi untuk latar terang maupun gelap `brand-dark`) sehingga navigasi full keyboard (`Tab` / `Shift+Tab`) selalu terlihat jelas.

3. REQ-A11Y-03 - Perluasan ARIA Live Regions & Reduced Motion:
   - Pertahankan `role="status" aria-live="polite"` pada `FeedbackCard.tsx` dan `<html lang="id">` pada `index.html`.
   - Tambahkan `aria-live="polite"` screen-reader announcement untuk perubahan status "Tandai Paham" di `SdlcRoadmap.tsx` (mis. "Fase 1 Planning ditandai paham. Total X dari 7 fase.") dan pesan error validasi nama pada `QuizSection.tsx`.
   - Pastikan elemen dekoratif pada `AgileVisualization.tsx` atau SVG dekoratif lain memiliki `aria-hidden="true"` serta menghormati `@media (prefers-reduced-motion: reduce)` di `src/index.css`.

Quality Gate wajib sebelum selesai:
- Jalankan `npm run lint`
- Jalankan `npm test`
- Jalankan `npm run build`

Laporkan daftar perbaikan kontras, focus state, dan aria-live yang dilakukan beserta hasil lint/test/build.
```

---

## Prompt 3 - Fase 2 (Batch A): Storage Manager, TTL 30 Hari, Export/Import, Skeleton & ErrorBoundary

```text
Kamu berperan sebagai Senior Frontend Engineer yang mengerjakan fondasi state persistence dan performance UX proyek SDLCraft.

Baca `update-prd.md` bagian REQ-TECH-01 dan REQ-TECH-02, serta baca file berikut:
- `src/App.tsx`
- `src/components/ErrorBoundary.tsx`
- `src/components/SdlcRoadmap.tsx`
- `src/components/QuizSection.tsx`
- `src/components/quiz/quizReducer.ts`
- `src/components/quiz/quizReducer.test.ts`

Tugas kamu HANYA mengerjakan REQ-TECH-01 dan REQ-TECH-02:
1. REQ-TECH-01 - Skeleton Screens, Progressive Hydration & Section Error Boundary:
   - Ganti `SectionFallback` di `src/App.tsx` (yang sebelumnya hanya `Loader2`) menjadi Skeleton Screen khusus yang mereplikasi kerangka visual `ModelComparison` dan `QuizSection` lengkap dengan label status progresif yang aksesibel.
   - Terapkan strategi lazy rendering/progressive hydration yang efisien pada `SdlcRoadmap.tsx` jika dibutuhkan untuk panel detail agar render awal tetap ringan.
   - Tingkatkan `src/components/ErrorBoundary.tsx` agar mendukung `sectionName` (pembungkusan per-section untuk `SdlcRoadmap`, `ModelComparison`, `QuizSection`), tombol "Coba Muat Ulang Bagian Ini", dan tombol darurat "Reset Cache Lokal" yang membersihkan state `sdlc_*` bila terjadi error korup.

2. REQ-TECH-02 - Manajemen State Terpusat, Session Expiry 30 Hari & Export/Import Progres:
   - Buat utilitas `src/utils/progressStorage.ts` untuk mengelola key `localStorage` (`sdlc_learned_phases`, `sdlc_quiz_session`, `sdlc_best_score`, `sdlc_user_name`, serta siap menampung `sdlc_practice_drafts` & `sdlc_phase_reflections`) secara terpusat:
     - Wrapper aman terhadap error `QuotaExceededError` / Private Browsing dengan fallback in-memory dan callback/state flag `isStorageAvailable` untuk menampilkan banner peringatan non-blocking.
     - Tambahkan `lastUpdatedAt` (epoch timestamp) pada sesi kuis (`sdlc_quiz_session`). Di `restoreQuizSession` / helper storage, jika sesi tidak aktif > 30 hari (`30 * 24 * 60 * 60 * 1000` ms), bersihkan sesi kuis secara otomatis namun tetap pertahankan `sdlc_best_score`, `sdlc_learned_phases`, `sdlc_practice_drafts`, `sdlc_phase_reflections`, dan `sdlc_user_name`.
     - Sediakan fungsi `exportProgressData()` dan `importProgressData(rawJson)` dengan validasi skema ketat (`schemaVersion`, tipe array/number/string/record valid, sanitasi nama) agar data korup atau tidak valid ditolak dengan aman.
   - Buat komponen `src/components/ProgressManagerModal.tsx` (dapat dibuka dari section progress atau footer):
     - Fitur download file `.json` progres belajar, salin ringkasan/tautan `mailto:` ke email, dan upload/paste JSON untuk import progres.

Quality Gate & Unit Test wajib:
- Buat `src/utils/progressStorage.test.ts` yang menguji: TTL 30 hari (kadaluarsa vs masih aktif, `bestScore` & `learnedPhases` tetap aman), Export/Import valid & invalid JSON, dan simulasi error `localStorage` fallback in-memory.
- Update `quizReducer.test.ts` bila signature `restoreQuizSession` berubah.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 4 - Fase 2 (Batch B): Onboarding FTUE, Breadcrumb, Global Progress & Mobile `< 360px`

```text
Kamu berperan sebagai Senior Frontend Engineer & UI/UX Specialist yang mengerjakan proyek SDLCraft.

Baca `update/update-prd.md` bagian REQ-UX-01, REQ-UX-02, dan REQ-UX-03, serta baca file berikut:
- `src/App.tsx`
- `src/components/SdlcRoadmap.tsx`
- `src/components/ModelComparison.tsx`
- `src/components/QuizSection.tsx`

Tugas kamu HANYA mengerjakan REQ-UX-01, REQ-UX-02, dan REQ-UX-03:
1. REQ-UX-01 - Onboarding / FTUE Modal 4 Slide:
   - Buat `src/components/OnboardingModal.tsx` yang muncul otomatis saat kunjungan pertama (`localStorage` key `sdlc_onboarding_done !== "true"`, gunakan helper aman dari `progressStorage.ts`).
   - Buat 4 slide interaktif berbahasa Indonesia:
     1) Navigasi Roadmap 7 Fase
     2) Bedah Detail Fase (5 Tab Materi)
     3) Catat Kemajuan dengan "Tandai Paham"
     4) Simulator Model & Kuis Studi Kasus + Badge IG Story
   - Sertakan tombol "Lewati Tutorial" di semua slide, navigasi "Sebelumnya / Lanjut / Mulai Belajar", step indicator dots, dukungan tombol `Escape` dan `ArrowLeft/ArrowRight`, serta focus trap selama modal terbuka.
   - Tambahkan tombol "Panduan" (`HelpCircle` / `?`) pada `Navbar` dan/atau `Footer` di `src/App.tsx` agar pengguna dapat membuka ulang tutorial kapan saja.

2. REQ-UX-02 - Breadcrumb Trail & Global Linear Progress Indicator:
   - Sinkronkan state `learnedPhasesCount` (0-7) ke level atas agar `Navbar` (`src/App.tsx`) menampilkan Global Linear Progress Bar di bagian bawah header beserta label ringkas `X/7 Fase`.
   - Di `SdlcRoadmap.tsx` tepat di atas konten/header `DetailPanel`, tampilkan Breadcrumb Trail interaktif: `Beranda > Fase {number}: {name} > {activeTabLabel}`, di mana klik `Beranda` scroll ke atas dan klik `Fase {number}` memfokuskan kartu fase.

3. REQ-UX-03 - Optimasi Mobile Experience (`< 360px`) & Touch Targets:
   - Audit dan perbaiki seluruh layout di `SdlcRoadmap.tsx`, `ModelComparison.tsx`, dan `QuizSection.tsx` untuk lebar viewport `320px` dan `360px` agar tidak ada horizontal overflow (`scrollWidth <= innerWidth`).
   - Pada tab navigasi `DetailPanel` (`role="tablist"`), tambahkan petunjuk visual overflow (fade/scroll hint di tepi kanan/kiri saat dapat digeser) dan panggil `scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })` saat tab berpindah.
   - Pastikan semua tombol aksi utama di mobile (tab `DetailPanel`, tombol "Tandai Paham", tombol "Fase berikutnya", tombol opsi kuis) memiliki tinggi sentuh minimal `44px` (`min-h-[44px]`).

Quality Gate wajib:
- Tambahkan unit test atau render smoke test untuk `OnboardingModal` dan sinkronisasi global progress di `App.smoke.test.tsx`.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 5 - Fase 2 (Batch C): Scaffolding, Gating & Akurasi Latihan, Timeline Studi Kasus & Diversifikasi Konten

```text
Kamu berperan sebagai Senior EdTech Frontend Engineer & Instructional Content Developer untuk proyek SDLCraft.

Baca `update-prd.md` bagian REQ-PED-02, REQ-CNT-02, REQ-CNT-03, dan REQ-CNT-03B, serta baca file:
- `src/App.tsx`
- `src/components/SdlcRoadmap.tsx`
- `src/components/QuizSection.tsx`
- `src/data/sdlcData.ts`
- `src/data/learningOutcomes.ts`
- `src/utils/progressStorage.ts`

Tugas kamu HANYA mengerjakan 4 requirement berikut:
1. REQ-PED-02 - Scaffolding Learning Pathway & Pre-Assessment Mode:
   - Tambahkan banner/stepper Learning Pathway di awal `SdlcRoadmap` yang menjelaskan alur: `1. Jelajahi 7 Fase` -> `2. Tandai Paham & Latihan` -> `3. Simulasi Model` -> `4. Kuis Kompetensi`, lengkap dengan indikator Progress Siklus Keseluruhan (Fase Dipahami `X/7`, Model Matcher, dan Status Kuis).
   - Di `QuizSection.tsx`, jika pengguna mulai mengerjakan kuis saat jumlah `learnedPhases < 7`, tampilkan prompt non-blocking (soft prerequisite):
     - Pilihan A: "Lanjut sebagai Pre-Assessment" (tandai sesi dengan flag `mode: "pre-assessment"` di state kuis dan tampilkan konteks diagnostik di hasil kuis).
     - Pilihan B: "Pelajari Fase Belum Paham" (scroll ke fase pertama yang belum ditandai paham di `SdlcRoadmap`).

2. REQ-CNT-02 - Gating Tombol Contoh Jawaban, Skor Akurasi Kesesuaian (%) & Refleksi per Fase:
   - Di tab `Latihan` (`src/components/SdlcRoadmap.tsx`):
     - Hapus tulisan `(Opsional)` pada label "Catatan Jawabanmu (Opsional)" sehingga menjadi "Catatan Jawabanmu" (wajib diisi terlebih dahulu sebelum membuka contoh jawaban).
     - Tetapkan syarat validasi pengisian minimal (mis. minimal 15 karakter non-spasi dan minimal 3 kata). Selama `practiceDraft` belum memenuhi syarat minimal:
       - Tombol "Lihat contoh jawaban" harus dalam keadaan terkunci (`disabled` / `aria-disabled`) dengan tampilan visual terkunci dan pesan petunjuk ringkas (mis. "Isi catatan jawabanmu minimal 15 karakter (3 kata) untuk membuka contoh jawaban.").
       - Jika pengguna menghapus isi `practiceDraft` kembali ke bawah batas minimal, reset `showPracticeAnswer` ke `false` dan kunci tombol kembali.
     - Setelah `practiceDraft` diisi hingga valid:
       - Tombol "Lihat contoh jawaban" terbuka (aktif) dan dapat diklik untuk membuka contoh jawaban.
       - Tepat di samping tombol "Lihat contoh jawaban" (dalam container `flex flex-wrap items-center gap-3` yang rapi di mobile `< 360px`), tampilkan badge persentase akurasi kesesuaian antara catatan jawaban user dengan contoh jawaban (mis. `Akurasi kesesuaian: 78%`).
   - Perbarui `src/data/learningOutcomes.ts` dan `SdlcPhase.practice` di `src/data/sdlcData.ts` dengan menambahkan:
     - `requiredConcepts: { label: string; keywords: string[] }[]` (3-4 kelompok konsep kunci beserta sinonim per fase).
     - `reflectionPrompt: string` (pertanyaan reflektif estimasi waktu/kendala nyata per fase).
   - Buat utilitas murni `src/utils/practiceValidator.ts` untuk menghitung skor akurasi kesesuaian (`0%-100%`) secara deterministik:
     - Gabungan berbobot antara cakupan `requiredConcepts` (70%) dan token overlap kata bermakna terhadap `expectedAnswer` setelah stopword removal Bahasa Indonesia (30%), dibulatkan ke `0-100`.
     - Saat contoh jawaban dibuka (atau lewat `aria-live="polite"`), tampilkan juga rincian konsep kunci yang sudah tercakup vs yang masih perlu ditambahkan.
   - Tambahkan input Refleksi Fase di bawah latihan, serta pastikan catatan jawaban user (`practiceDraft`) per fase disimpan otomatis ke `localStorage` (`sdlc_practice_drafts`) dan refleksi ke `sdlc_phase_reflections` via `progressStorage.ts` agar tidak hilang saat user berpindah fase, menutup panel, maupun me-refresh halaman (sekaligus menjaga status terbukanya tombol "Lihat contoh jawaban" & badge akurasi `%`).

3. REQ-CNT-03 & REQ-CNT-03B - Visual Timeline Studi Kasus & Diversifikasi Konteks/Peran:
   - Tambahkan field `timeline: { stage: string; duration: string; milestone: string }[]` pada `SdlcCaseStudy` untuk semua 7 fase di `src/data/sdlcData.ts` dan render sebagai timeline visual responsif (horizontal di desktop, vertikal di mobile) di tab `Studi Kasus`.
   - Diversifikasi minimal 3 studi kasus/sub-skenario ke konteks Startup Tech/Fintech, Non-Profit/Sosial, dan Lingkungan/Agritech serta tambahkan peran non-tradisional relevan (Design Thinking Facilitator, Citizen Developer, Community Manager) pada fase yang sesuai di `sdlcData.ts`.

Quality Gate wajib:
- Buat `src/utils/practiceValidator.test.ts` yang menguji: validasi batas minimal draft (kosong/spasi/terlalu pendek vs valid), perhitungan persentase akurasi (0%, parsial, tinggi/sinonim), dan stopword handling, serta verifikasi persistensi `sdlc_practice_drafts` per fase di `localStorage` tidak hilang saat refresh/pindah fase.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 6 - Fase 2 (Batch D): Ekspansi 20 Soal (Bloom C1-C5, SATA, Matching) & Spaced Repetition Feedback

```text
Kamu berperan sebagai Senior Frontend Engineer & EdTech Assessment Engineer untuk proyek SDLCraft.

Baca `update-prd.md` bagian REQ-QZ-02, REQ-QZ-01, dan REQ-GAM-02 (khusus bagian error-based learning pada `FeedbackCard`), serta baca file:
- `src/data/quizData.ts`
- `src/data/quizData.test.ts`
- `src/components/QuizSection.tsx`
- `src/components/quiz/quizReducer.ts`
- `src/components/quiz/quizReducer.test.ts`
- `src/components/quiz/OptionButton.tsx`
- `src/components/quiz/FeedbackCard.tsx`
- `src/components/quiz/ReviewScreen.tsx`
- `src/utils/progressStorage.ts`

Tugas kamu HANYA mengerjakan REQ-QZ-02, REQ-QZ-01, dan bagian error-based learning dari REQ-GAM-02:
1. REQ-QZ-02 - Ekspansi Bank Soal ke 20 Soal & Variasi Tipe Soal:
   - Perluas `QuizQuestion` di `src/data/quizData.ts` dengan metadata:
     - `type: "single-choice" | "sata" | "matching"`
     - `difficulty: "easy" | "medium" | "hard" | "expert"` (C1 Mengingat untuk soal 1-5, C2 Memahami untuk 6-10, C3 Mengaplikasikan untuk 11-15, C4-C5 Menganalisis/Evaluasi untuk 16-20)
     - `competency: "requirements" | "design" | "qa" | "pm" | "documentation"`
   - Lengkapi `quizQuestions` dari 11 menjadi 20 soal berkualitas tinggi dengan distractor yang realistis dan `wrongExplanations` lengkap:
     - Minimal 2-3 soal bertipe SATA (Select All That Apply) (`correctOptionIds: string[]`, UI checkbox + tombol "Periksa Jawaban").
     - Minimal 1-2 soal bertipe Matching (`pairs: { leftId: string; leftText: string; rightId: string; rightText: string }[]`, `correctPairs: Record<string, string>`, UI dropdown/pemilih pasangan yang aksesibel dengan keyboard & mobile).
   - Perbarui `quizReducer.ts`, `QuizSection.tsx`, dan `ReviewScreen.tsx` agar mendukung ketiga tipe soal tersebut dengan aman dan backward-compatible pada `restoreQuizSession`.

2. REQ-QZ-01 & REQ-GAM-02 - Progressive Hint + Re-Attempt & Spaced Repetition Soal Salah:
   - Di `FeedbackCard.tsx` dan `quizReducer.ts`:
     - Saat jawaban pertama user salah, tampilkan Hint (`Petunjuk`) terlebih dahulu tanpa langsung membocorkan pembahasan penuh.
     - Sediakan 2 tombol: "Coba Jawab Lagi" (memberi 1 kesempatan mencoba ulang untuk pembelajaran; catatan: perhitungan skor akhir kuis tetap berdasar percobaan pertama `firstAttemptCorrect` agar adil) dan "Lihat Kunci & Pembahasan".
     - Setelah solusi ditampilkan, sediakan section expandable "Mengapa pilihan lain juga keliru?" yang menjelaskan seluruh opsi pengecoh lainnya (`wrongExplanations`).
   - Implementasikan Spaced Repetition History di `progressStorage.ts` (`sdlc_question_history`):
     - Rekam `wrongCount`, `attempts`, `lastWrongAt`, `masteryStreak` per `questionId`.
     - Sediakan opsi mode di layar awal `QuizSection.tsx`: "Kuis Lengkap (20 Soal)" dan "Latih Soal Perlu Diulang" (muncul jika ada soal yang pernah salah dengan `masteryStreak < 2`), serta prioritaskan urutan soal yang pernah salah saat sesi latihan ulang.

Quality Gate wajib:
- Perbarui `quizData.test.ts` memvalidasi tepat 20 soal, variasi tipe (`single-choice`, `sata`, `matching`), distribusi kesulitan, kompetensi, dan kelengkapan `wrongExplanations`.
- Perbarui `quizReducer.test.ts` menguji `sata`, `matching`, `re-attempt` (skor tetap dihitung dari `firstAttempt`), dan session restore.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 7 - Fase 2 (Batch E): Rekalibrasi Badge, Skill Wheel, Personalized Path & Refleksi Pasca-Kuis

```text
Kamu berperan sebagai Senior Frontend Engineer untuk proyek SDLCraft.

Baca `update-prd.md` bagian REQ-GAM-01, REQ-QZ-03, dan REQ-GAM-02 (bagian Reflection Prompt di `SummaryScreen`), serta baca file:
- `src/utils/scoreBadge.ts`
- `src/utils/scoreBadge.test.ts`
- `src/utils/canvasBadge.ts`
- `src/utils/canvasBadge.test.ts`
- `src/components/quiz/SummaryScreen.tsx`
- `src/data/quizData.ts`
- `src/utils/progressStorage.ts`

Tugas kamu HANYA mengerjakan REQ-GAM-01, REQ-QZ-03, dan Reflection Prompt pasca-kuis (`REQ-GAM-02`):
1. REQ-GAM-01 - Rekalibrasi Badge Thresholds:
   - Perbarui `src/utils/scoreBadge.ts` (tetap pertahankan `PASS_SCORE = 70`) untuk memecah kategori lulus menjadi sub-tier yang lebih spesifik:
     - `< 60%`: `Junior Analyst` (`passed: false`)
     - `60-69%`: `System Analyst` - "Progres baik - belum lulus" (`passed: false`)
     - `70-79%`: `System Analyst · Emerging` - "Lulus - Fondasi alur SDLC terbentuk" (`passed: true`)
     - `80-85%`: `System Analyst · Proficient` - "Lulus - Analisis skenario matang" (`passed: true`)
     - `86-100%`: `Lead Solution Architect · Distinguished` - "Penguasaan arsitektur tingkat tinggi" (`passed: true`)
   - Sinkronkan tampilan sub-tier/label baru ke `SummaryScreen.tsx` dan `src/utils/canvasBadge.ts` (pastikan teks tidak terpotong pada kanvas 1080x1920 IG Story).

2. REQ-QZ-03 - Skill Wheel (5 Kompetensi) & Personalized Learning Path:
   - Buat utilitas agregasi kompetensi (mis. `src/utils/competencyMapping.ts`) yang menghitung akurasi per kompetensi dari jawaban kuis:
     1) `Requirements Elicitation`
     2) `System Design`
     3) `Quality Assurance`
     4) `Project Management`
     5) `Documentation`
   - Buat komponen SVG ringan `src/components/quiz/SkillWheel.tsx` (tanpa menambah library chart eksternal) yang merender radar chart 5 sumbu beserta fallback daftar/tabel nilai teks yang aksesibel untuk screen reader.
   - Tambahkan bagian Personalized Learning Path di `SummaryScreen.tsx`: identifikasi fase SDLC dan kompetensi dengan skor `< 70%` dan tampilkan rekomendasi fase spesifik yang disarankan untuk dipelajari ulang beserta tombol langsung menuju fase tersebut (`onFocusPhase`).

3. REQ-GAM-02 - Reflection Prompt Pasca-Kuis:
   - Tambahkan kartu Refleksi Singkat di `SummaryScreen.tsx` ("Apa bagian yang paling menantang dari kuis ini?") dengan pilihan chip cepat + textarea opsional, tersimpan otomatis ke `progressStorage.ts` (`sdlc_quiz_reflections`) dengan status konfirmasi `aria-live="polite"`.

Quality Gate wajib:
- Perbarui `scoreBadge.test.ts` dan `canvasBadge.test.ts` sesuai threshold baru (uji batas 59, 60, 69, 70, 79, 80, 85, 86, 100).
- Tambahkan unit test untuk `competencyMapping.ts`.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 8 - Fase 3 (Batch A): Concept Map Interaktif & Ekosistem Penguasaan Glosarium

```text
Kamu berperan sebagai Senior EdTech Frontend Engineer untuk proyek SDLCraft.

Baca `update-prd.md` bagian REQ-CNT-04 dan REQ-GLS-01, serta baca file berikut:
- `src/data/sdlcData.ts`
- `src/data/glossary.ts`
- `src/components/SdlcRoadmap.tsx`
- `src/App.tsx`
- `src/utils/progressStorage.ts`

Tugas kamu HANYA mengerjakan REQ-CNT-04 dan REQ-GLS-01:
1. REQ-CNT-04 - Concept Map Hubungan Antar-Fase:
   - Buat komponen `src/components/SdlcConceptMap.tsx` yang memvisualisasikan keterkaitan aliran Output Artefak -> Input Dokumen antar 7 fase SDLC, termasuk feedback loop dari `Maintenance` kembali ke `Planning/Analysis`.
   - Sediakan akses dari bagian bawah `SdlcRoadmap.tsx` (dan highlight khusus ketika `7/7` fase telah ditandai paham).
   - Klik salah satu node fase pada Concept Map langsung membuka dan men-scroll ke `DetailPanel` fase tersebut. Pastikan aksesibel via keyboard dan responsif di mobile.

2. REQ-GLS-01 - Term Highlighting Tooltip, Glossary Challenge & Spaced Repetition Flashcards:
   - Term Highlighting Tooltip: Buat komponen helper teks aman (tanpa `dangerouslySetInnerHTML`) yang mendeteksi istilah dari `glossary.ts` di dalam `objective` dan `caseStudy.description`, lalu merender trigger tooltip interaktif yang menampilkan definisi singkat saat hover, fokus keyboard, atau tap di mobile.
   - Glossary Lab (Mini-Game & Flashcards): Buat komponen `src/components/GlossaryLab.tsx` (lazy-loaded atau dapat dibuka dari navigasi/roadmap) yang memiliki 2 tab:
     1) Glossary Challenge: Mini-game 5 pertanyaan acak (tebak definisi/istilah dari seluruh fase) dengan skor dan feedback instan.
     2) Flashcards (Spaced Repetition): Kartu flip per istilah dengan 3 tombol penguasaan ("Ulangi", "Ragu", "Sudah Hafal") yang menjadwalkan ulang kemunculan istilah dan tersimpan di `progressStorage.ts` (`sdlc_glossary_srs`).

Quality Gate wajib:
- Buat unit test untuk helper deteksi istilah glosarium (memastikan tidak merusak kata sebagian/case-insensitive dan aman dari XSS) serta logika penjadwalan SRS flashcard.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga semua lulus.
```

---

## Prompt 9 - Fase 3 (Batch B): Cloud Sync Adapter, PWA Offline, A/B Flag & Norm-Referenced Scoring

```text
Kamu berperan sebagai Senior Fullstack/Frontend Architect untuk proyek SDLCraft.

Baca `update-prd.md` bagian REQ-TECH-03 dan REQ-QZ-04, serta baca file:
- `vite.config.ts`
- `package.json`
- `src/utils/progressStorage.ts`
- `src/utils/scoreBadge.ts`
- `src/components/ProgressManagerModal.tsx`
- `src/components/quiz/SummaryScreen.tsx`

Tugas kamu HANYA mengerjakan fondasi Rilis 3 (REQ-TECH-03 dan REQ-QZ-04) secara bersih tanpa merusak mode lokal/offline saat ini:
1. REQ-TECH-03 - PWA Offline Support, Cloud Sync Adapter & Feature Flags:
   - PWA Offline: Konfigurasikan dukungan PWA (Web App Manifest, ikon, dan Service Worker caching aset statis melalui `vite-plugin-pwa` atau konfigurasi Vite yang kompatibel dengan CI & Vercel) sehingga SDLCraft tetap dapat diakses offline setelah kunjungan pertama.
   - Cloud Sync Adapter (Opt-In & Decoupled): Buat antarmuka `CloudSyncProvider` (`src/utils/cloudSync.ts`) dengan implementasi default `LocalOnlySyncProvider` + adapter opsional berbasis environment variable (mis. `VITE_SYNC_ENDPOINT` / Supabase/Firebase REST client tanpa hardcode secret) serta UI status sinkronisasi opt-in di `ProgressManagerModal.tsx`. Jika env tidak dikonfigurasi, aplikasi tetap berjalan mulus 100% client-side.
   - A/B Experiment Flag Ringan: Buat helper `src/utils/experiments.ts` yang deterministik (disimpan di `localStorage`) untuk mendukung eksperimen varian copy/threshold badge tanpa mengubah perilaku default saat flag non-aktif.

2. REQ-QZ-04 - Norm-Referenced Scoring (Benchmark):
   - Tambahkan utilitas benchmark di `src/utils/competencyMapping.ts` atau `src/utils/benchmark.ts`:
     - Jika endpoint agregat anonim aktif, tampilkan posisi persentil/perbandingan dengan rata-rata peserta.
     - Jika berjalan dalam mode lokal tanpa backend agregat, tampilkan perbandingan terhadap Target Benchmark Kurikulum SI (mis. ambang lulus 70% dan target penguasaan matang 85%) secara transparan tanpa mengarang angka statistik fiktif.

Quality Gate wajib:
- Tambahkan unit test untuk `cloudSync` fallback, `experiments`, dan `benchmark`.
- Pastikan `.github/workflows/ci.yml` (`npm run lint`, `npm test`, `npm run build`) tetap berjalan hijau tanpa memerlukan env secret eksternal.
```
