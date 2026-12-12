/**
 * Helper terpusat untuk manajemen `localStorage` SDLCraft (REQ-TECH-02).
 *
 * Fitur:
 * - Wrapper aman terhadap `QuotaExceededError` / Private Browsing dengan
 *   fallback in-memory dan flag `isStorageAvailable` untuk banner peringatan.
 * - Semua key `sdlc_*` dikelola terpusat (learned_phases, quiz_session,
 *   best_score, user_name, practice_drafts, phase_reflections, question_history).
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
  PHASE_REFLECTIONS: "sdlc_phase_reflections",
  QUESTION_HISTORY: "sdlc_question_history",
  ONBOARDING_DONE: "sdlc_onboarding_done",
  MODEL_SIMULATION: "sdlc_model_simulation",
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
  phaseReflections: Record<string, string>;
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

  const rawReflections = getItem(STORAGE_KEYS.PHASE_REFLECTIONS);
  const phaseReflections: Record<string, string> = rawReflections
    ? (() => {
        try {
          const parsed = JSON.parse(rawReflections);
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
    phaseReflections,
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

/** Buat tautan `mailto:` dengan ringkasan progres dalam body email. */
export function createProgressMailto(): string {
  const data = exportProgressData();
  const learnedCount = data.learnedPhases.length;
  const totalPhases = 7;
  const pct = Math.round((learnedCount / totalPhases) * 100);
  const body = encodeURIComponent(
    `Halo,\n\nIni ringkasan progres belajar SDLCraft saya:\n\n` +
      `Nama: ${data.userName}\n` +
      `Fase dipahami: ${learnedCount}/${totalPhases} (${pct}%)\n` +
      `Skor terbaik: ${data.bestScore ?? "-"}\n` +
      `Diekspor: ${new Date(data.exportedAt).toLocaleString("id-ID")}\n\n` +
      `Terima kasih.`,
  );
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

  let phaseReflectionsToSave: Record<string, string> | undefined;
  if (
    obj.phaseReflections &&
    typeof obj.phaseReflections === "object" &&
    !Array.isArray(obj.phaseReflections)
  ) {
    const reflections: Record<string, string> = {};
    for (const [key, value] of Object.entries(obj.phaseReflections)) {
      if (typeof value === "string") reflections[key] = value;
    }
    phaseReflectionsToSave = reflections;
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

  if (phaseReflectionsToSave !== undefined) {
    setItem(
      STORAGE_KEYS.PHASE_REFLECTIONS,
      JSON.stringify(phaseReflectionsToSave),
    );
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
