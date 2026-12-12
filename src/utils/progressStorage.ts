/**
 * Helper terpusat untuk manajemen `localStorage` SDLCraft (REQ-TECH-02).
 *
 * Fitur:
 * - Wrapper aman terhadap `QuotaExceededError` / Private Browsing dengan
 *   fallback in-memory dan flag `isStorageAvailable` untuk banner peringatan.
 * - Semua key `sdlc_*` dikelola terpusat (learned_phases, quiz_session,
 *   best_score, user_name, practice_drafts, question_history).
 * - `lastUpdatedAt` (epoch ms) pada sesi kuis; TTL 30 hari dibersihkan otomatis
 *   saat memulihkan, tanpa menghapus data selain sesi kuis.
 * - `exportProgressData()` / `importProgressData()` dengan validasi skema ketat
 *   (`schemaVersion`, sanitasi nama, tipe array/number/string/record).
 * - `clearSdlcStorage()` untuk membersihkan seluruh key `sdlc_*` (Reset Cache Lokal).
 */
export interface SafeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  isAvailable(): boolean;
}

export const STORAGE_KEYS = {
  LEARNED_PHASES: "sdlc_learned_phases",
  QUIZ_SESSION: "sdlc_quiz_session",
  BEST_SCORE: "sdlc_best_score",
  USER_NAME: "sdlc_user_name",
  PRACTICE_DRAFTS: "sdlc_practice_drafts",
  QUESTION_HISTORY: "sdlc_question_history",
  ONBOARDING_DONE: "sdlc_onboarding_done",
  MODEL_SIMULATION: "sdlc_model_simulation",
  QUIZ_REFLECTIONS: "sdlc_quiz_reflections",
  GLOSSARY_SRS: "sdlc_glossary_srs",
} as const;

export const STORAGE_KEY_LIST: readonly string[] = Object.values(STORAGE_KEYS);

/** TTL sesi kuis: 30 hari dalam milidetik. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** Versi skema paket export/import. */
export const EXPORT_SCHEMA_VERSION = 1;

/** Paket data yang diekspor / diimpor. */
export interface ProgressExportData {
  schemaVersion: number;
  exportedAt: number;
  userName: string;
  learnedPhases: string[];
  bestScore: number | null;
  practiceDrafts: Record<string, string>;
  questionHistory: Record<string, unknown>;
}

class LocalStorageFallback implements SafeStorage {
  private memory = new Map<string, string>();
  private readonly available: boolean;

  constructor() {
    let available = false;
    if (typeof localStorage !== "undefined") {
      try {
        const probe = "__sdlc_storage_probe__";
        localStorage.setItem(probe, probe);
        localStorage.removeItem(probe);
        available = true;
      } catch {
        available = false;
      }
    }
    this.available = available;
  }

  getItem(key: string): string | null {
    if (!this.available) return this.memory.get(key) ?? null;
    try {
      return localStorage.getItem(key);
    } catch {
      return this.memory.get(key) ?? null;
    }
  }

  setItem(key: string, value: string): void {
    if (this.available) {
      try {
        localStorage.setItem(key, value);
        return;
      } catch {
        // Kehabisan kuota / penyimpanan diblokir: fallback ke memori.
      }
    }
    this.memory.set(key, value);
  }

  removeItem(key: string): void {
    if (this.available) {
      try {
        localStorage.removeItem(key);
        return;
      } catch {
        // Abaikan error penyimpanan.
      }
    }
    this.memory.delete(key);
  }

  isAvailable(): boolean {
    return this.available;
  }
}

export const storage: SafeStorage = new LocalStorageFallback();

export function getItem(key: string): string | null {
  return storage.getItem(key);
}

export function setItem(key: string, value: string): void {
  storage.setItem(key, value);
}

export function removeItem(key: string): void {
  storage.removeItem(key);
}

export function isStorageAvailable(): boolean {
  return storage.isAvailable();
}

/**
 * Lapisan sessionStorage untuk data yang sedang diketik (draft latihan).
 * sessionStorage bertahan selama tab aktif, sehingga perpindahan
 * fase/komponen di sesi yang sama tidak kehilangan input. localStorage tetap
 * dipakai sebagai sumber jangka panjang dan untuk export/import.
 */
export function getSessionItem(key: string): string | null {
  try {
    return typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(key)
      : null;
  } catch {
    return null;
  }
}

export function setSessionItem(key: string, value: string): void {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // Mode privat / kuota penuh: abaikan, localStorage tetap menjadi cadangan.
  }
}

/** Ambil semua key `sdlc_*` yang tersimpan (hanya yang ada). */
export function getAllSdlcData(): Record<string, string> {
  const data: Record<string, string> = {};
  for (const key of STORAGE_KEY_LIST) {
    const value = getItem(key);
    if (value !== null) data[key] = value;
  }
  return data;
}

/** Bersihkan seluruh key `sdlc_*` (digunakan tombol Reset Cache Lokal). */
export function clearSdlcStorage(): void {
  for (const key of STORAGE_KEY_LIST) {
    removeItem(key);
  }
}

/**
 * Bangun paket data progres untuk diekspor.
 * Hanya menyertakan key yang telah di-set agar paket tetap ringan.
 */
export function exportProgressData(): ProgressExportData {
  const rawLearned = getItem(STORAGE_KEYS.LEARNED_PHASES);
  const learnedPhases: string[] = rawLearned
    ? (() => {
        try {
          const parsed = JSON.parse(rawLearned);
          return Array.isArray(parsed)
            ? parsed.filter((id): id is string => typeof id === "string")
            : [];
        } catch {
          return [];
        }
      })()
    : [];

  const rawBest = getItem(STORAGE_KEYS.BEST_SCORE);
  const bestScore = rawBest !== null ? Number(rawBest) : null;

  const rawDrafts = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
  const practiceDrafts: Record<string, string> = rawDrafts
    ? (() => {
        try {
          const parsed = JSON.parse(rawDrafts);
          return typeof parsed === "object" && parsed !== null
            ? parsed
            : {};
        } catch {
          return {};
        }
      })()
    : {};

  const rawHistory = getItem(STORAGE_KEYS.QUESTION_HISTORY);
  const questionHistory: Record<string, unknown> = rawHistory
    ? (() => {
        try {
          const parsed = JSON.parse(rawHistory);
          return typeof parsed === "object" && parsed !== null
            ? parsed
            : {};
        } catch {
          return {};
        }
      })()
    : {};

  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: Date.now(),
    userName: getItem(STORAGE_KEYS.USER_NAME) ?? "",
    learnedPhases,
    bestScore: Number.isFinite(bestScore!) ? bestScore! : null,
    practiceDrafts,
    questionHistory,
  };
}

/** Unduh paket progres sebagai file `.json`. */
export function downloadProgressJson(): void {
  const data = exportProgressData();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sdlc-progres-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Ringkasan progres dalam teks biasa yang siap ditempel ke badan email.
 * Lebih ramah dibaca daripada URL `mailto:` mentah.
 */
export function createProgressSummaryText(): string {
  const data = exportProgressData();
  const learnedCount = data.learnedPhases.length;
  const totalPhases = 7;
  const pct = Math.round((learnedCount / totalPhases) * 100);
  return (
    `Ringkasan Progres Belajar SDLCraft\n\n` +
    `Nama: ${data.userName || "-"}\n` +
    `Fase dipahami: ${learnedCount}/${totalPhases} (${pct}%)\n` +
    `Skor terbaik: ${data.bestScore ?? "-"}\n` +
    `Diekspor: ${new Date(data.exportedAt).toLocaleString("id-ID")}\n\n` +
    `Terima kasih.`
  );
}

/** Buat tautan `mailto:` dengan ringkasan progres dalam body email. */
export function createProgressMailto(): string {
  const body = encodeURIComponent(createProgressSummaryText());
  return `mailto:?subject=Ringkasan%20Progres%20SDLCraft&body=${body}`;
}

/**
 * Impor data progres dari string JSON dengan validasi skema ketat.
 * Melempar `Error` dengan pesan aman bila data tidak valid.
 */
export function importProgressData(rawJson: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Format JSON tidak valid. Pastikan file tidak rusak.");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    throw new Error("Data progres harus berupa objek JSON.");
  }

  const obj = parsed as Record<string, unknown>;

  if (obj.schemaVersion !== EXPORT_SCHEMA_VERSION) {
    throw new Error(
      `Versi skema tidak didukung (ditemukan ${obj.schemaVersion}, diharapkan ${EXPORT_SCHEMA_VERSION}).`,
    );
  }

  // ── Validasi semua field terlebih dahulu sebelum menulis data ──
  // (agar state aktif tidak terusir jika ada field yang tidak valid)

  let sanitizedUserName: string | undefined;
  if (typeof obj.userName === "string") {
    sanitizedUserName = obj.userName.replace(/[<>"'&]/g, (char) => {
      const map: Record<string, string> = {
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
        "&": "&amp;",
      };
      return map[char] ?? char;
    });
    if (sanitizedUserName.length > 48) {
      sanitizedUserName = sanitizedUserName.slice(0, 48);
    }
  }

  let learnedPhasesToSave: string[] | undefined;
  if (Array.isArray(obj.learnedPhases)) {
    learnedPhasesToSave = obj.learnedPhases.filter(
      (id): id is string => typeof id === "string",
    );
  }

  let bestScoreToSave: string | null | undefined;
  if (obj.bestScore === null || obj.bestScore === undefined) {
    bestScoreToSave = null;
  } else if (
    typeof obj.bestScore === "number" &&
    Number.isFinite(obj.bestScore)
  ) {
    bestScoreToSave = String(Math.max(0, Math.min(100, Math.round(obj.bestScore))));
  } else {
    throw new Error("bestScore harus berupa angka 0-100 atau null.");
  }

  let practiceDraftsToSave: Record<string, string> | undefined;
  if (
    obj.practiceDrafts &&
    typeof obj.practiceDrafts === "object" &&
    !Array.isArray(obj.practiceDrafts)
  ) {
    const drafts: Record<string, string> = {};
    for (const [key, value] of Object.entries(obj.practiceDrafts)) {
      if (typeof value === "string") drafts[key] = value;
    }
    practiceDraftsToSave = drafts;
  }

  let questionHistoryToSave: string | undefined;
  if (
    obj.questionHistory &&
    typeof obj.questionHistory === "object" &&
    !Array.isArray(obj.questionHistory)
  ) {
    questionHistoryToSave = JSON.stringify(obj.questionHistory);
  }

  // ── Semua validasi lolos, tulis ke storage ──
  if (sanitizedUserName !== undefined) {
    setItem(STORAGE_KEYS.USER_NAME, sanitizedUserName);
  }

  if (learnedPhasesToSave !== undefined) {
    setItem(STORAGE_KEYS.LEARNED_PHASES, JSON.stringify(learnedPhasesToSave));
  }

  if (bestScoreToSave !== undefined) {
    if (bestScoreToSave === null) {
      removeItem(STORAGE_KEYS.BEST_SCORE);
    } else {
      setItem(STORAGE_KEYS.BEST_SCORE, bestScoreToSave);
    }
  }

  if (practiceDraftsToSave !== undefined) {
    setItem(STORAGE_KEYS.PRACTICE_DRAFTS, JSON.stringify(practiceDraftsToSave));
  }

  if (questionHistoryToSave !== undefined) {
    setItem(STORAGE_KEYS.QUESTION_HISTORY, questionHistoryToSave);
  }
}

/**
 * Periksa apakah sesi kuis sudah kadaluarsa (> 30 hari sejak lastUpdatedAt).
 * Mengembalikan `true` bila sesi harus dibuang.
 */
export function isQuizSessionExpired(raw: string | null): boolean {
  if (!raw) return true;
  try {
    const parsed = JSON.parse(raw) as { lastUpdatedAt?: number };
    const lastUpdated = parsed?.lastUpdatedAt;
    if (typeof lastUpdated !== "number" || !Number.isFinite(lastUpdated)) {
      return true;
    }
    return Date.now() - lastUpdated > SESSION_TTL_MS;
  } catch {
    return true;
  }
}

// ── Spaced Repetition History (REQ-QZ-01) ──────────────────────────────────
// Statistik per soal disimpan di `sdlc_question_history` dan hanya dihitung
// dari percobaan pertama (bukan re-attempt) agar konsisten dengan skor.

export interface QuestionHistoryEntry {
  /** Jumlah percobaan pertama pada soal ini. */
  attempts: number;
  /** Berapa kali percobaan pertama salah. */
  wrongCount: number;
  /** Epoch ms saat terakhir salah, atau null bila belum pernah salah. */
  lastWrongAt: number | null;
  /** Jumlah jawaban benar beruntun sejak salah terakhir. */
  masteryStreak: number;
}

export type QuestionHistory = Record<string, QuestionHistoryEntry>;

const EMPTY_HISTORY_ENTRY: QuestionHistoryEntry = {
  attempts: 0,
  wrongCount: 0,
  lastWrongAt: null,
  masteryStreak: 0,
};

function sanitizeHistoryEntry(value: unknown): QuestionHistoryEntry | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const attempts =
    typeof raw.attempts === "number" && Number.isFinite(raw.attempts)
      ? Math.max(0, Math.floor(raw.attempts))
      : 0;
  const wrongCount =
    typeof raw.wrongCount === "number" && Number.isFinite(raw.wrongCount)
      ? Math.max(0, Math.floor(raw.wrongCount))
      : 0;
  const masteryStreak =
    typeof raw.masteryStreak === "number" && Number.isFinite(raw.masteryStreak)
      ? Math.max(0, Math.floor(raw.masteryStreak))
      : 0;
  const lastWrongAt =
    typeof raw.lastWrongAt === "number" && Number.isFinite(raw.lastWrongAt)
      ? raw.lastWrongAt
      : null;
  return { attempts, wrongCount, lastWrongAt, masteryStreak };
}

/** Baca riwayat soal dari storage dengan sanitasi bentuk data. */
export function loadQuestionHistory(): QuestionHistory {
  const raw = getItem(STORAGE_KEYS.QUESTION_HISTORY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const history: QuestionHistory = {};
    for (const [key, value] of Object.entries(parsed)) {
      const entry = sanitizeHistoryEntry(value);
      if (entry) history[key] = entry;
    }
    return history;
  } catch {
    return {};
  }
}

export function saveQuestionHistory(history: QuestionHistory): void {
  setItem(STORAGE_KEYS.QUESTION_HISTORY, JSON.stringify(history));
}

/**
 * Rekam satu percobaan pertama. Jawaban salah mereset `masteryStreak` dan
 * memperbarui `lastWrongAt`; jawaban benar menaikkan `masteryStreak`.
 */
export function recordQuestionAttempt(
  questionId: number,
  isCorrect: boolean,
): QuestionHistory {
  const history = loadQuestionHistory();
  const key = String(questionId);
  const previous = history[key] ?? EMPTY_HISTORY_ENTRY;
  history[key] = {
    attempts: previous.attempts + 1,
    wrongCount: previous.wrongCount + (isCorrect ? 0 : 1),
    lastWrongAt: isCorrect ? previous.lastWrongAt : Date.now(),
    masteryStreak: isCorrect ? previous.masteryStreak + 1 : 0,
  };
  saveQuestionHistory(history);
  return history;
}

/**
 * Soal yang perlu diulang: pernah salah dan belum mencapai mastery 2.
 * Diurutkan dari yang paling lemah (mastery terendah, salah terbanyak,
 * lalu yang paling baru salah).
 */
export function getQuestionsNeedingReview(history: QuestionHistory): number[] {
  return Object.entries(history)
    .filter(([, entry]) => entry.wrongCount > 0 && entry.masteryStreak < 2)
    .sort(([, a], [, b]) => {
      if (a.masteryStreak !== b.masteryStreak) return a.masteryStreak - b.masteryStreak;
      if (a.wrongCount !== b.wrongCount) return b.wrongCount - a.wrongCount;
      return (b.lastWrongAt ?? 0) - (a.lastWrongAt ?? 0);
    })
    .map(([key]) => Number(key))
    .filter((id) => Number.isInteger(id));
}

// ── Refleksi Pasca-Kuis (REQ-GAM-02) ───────────────────────────────────────
// Menyimpan refleksi metakognitif terakhir (dan riwayat ringkas) agar dapat
// direview kembali setelah kuis.

export interface QuizReflection {
  /** Chip konsep yang dianggap menantang. */
  chips: string[];
  /** Catatan bebas opsional. */
  note: string;
  /** Epoch ms saat refleksi disimpan. */
  createdAt: number;
}

const MAX_REFLECTIONS = 20;
const MAX_NOTE_LENGTH = 500;

function sanitizeReflection(value: unknown): QuizReflection | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const chips = Array.isArray(raw.chips)
    ? raw.chips
        .filter((chip): chip is string => typeof chip === "string")
        .map((chip) => chip.slice(0, 80))
        .slice(0, 10)
    : [];
  const note = typeof raw.note === "string" ? raw.note.slice(0, MAX_NOTE_LENGTH) : "";
  const createdAt =
    typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt)
      ? raw.createdAt
      : Date.now();
  if (chips.length === 0 && note.trim().length === 0) return null;
  return { chips, note, createdAt };
}

/** Baca seluruh refleksi tersimpan (terbaru lebih dulu). */
export function loadQuizReflections(): QuizReflection[] {
  const raw = getItem(STORAGE_KEYS.QUIZ_REFLECTIONS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeReflection)
      .filter((item): item is QuizReflection => item !== null)
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

/** Simpan refleksi baru dan kembalikan daftar terbaru. */
export function saveQuizReflection(
  reflection: Omit<QuizReflection, "createdAt"> & { createdAt?: number },
): QuizReflection[] {
  const entry = sanitizeReflection({
    ...reflection,
    createdAt: reflection.createdAt ?? Date.now(),
  });
  if (!entry) return loadQuizReflections();

  const next = [entry, ...loadQuizReflections()]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_REFLECTIONS);
  setItem(STORAGE_KEYS.QUIZ_REFLECTIONS, JSON.stringify(next));
  return next;
}

/** Refleksi terakhir, atau null bila belum pernah mengisi. */
export function getLatestQuizReflection(): QuizReflection | null {
  return loadQuizReflections()[0] ?? null;
}
