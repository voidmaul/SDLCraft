/**
 * Utilitas murni untuk validasi dan evaluasi akurasi kesesuaian catatan jawaban
 * latihan fase (REQ-CNT-02).
 *
 * Semua fungsi di sini deterministik dan tidak bergantung pada backend, sehingga
 * hasilnya konsisten di seluruh sesi dan mudah diuji secara terisolasi.
 */

/** Kata henti (stopwords) Bahasa Indonesia yang diabaikan saat menghitung overlap token. */
const INDONESIAN_STOPWORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "pada",
  "untuk",
  "dengan",
  "adalah",
  "atau",
  "tidak",
  "nya",
  "ini",
  "itu",
  "apa",
  "saya",
  "kamu",
  "dia",
  "mereka",
  "kita",
  "kami",
  "sudah",
  "belum",
  "bisa",
  "dapat",
  "juga",
  "secara",
  "sebagai",
  "dalam",
  "tanpa",
  "setelah",
  "sebelum",
  "saat",
  "ketika",
  "jika",
  "maka",
  "karena",
  "tetapi",
  "namun",
  "agar",
  "supaya",
  "oleh",
  "terhadap",
  "mengenai",
  "tentang",
  "antara",
  "selama",
  "sampai",
  "hingga",
  "lagi",
  "masih",
  "sangat",
  "ada",
  "apakah",
  "bagaimana",
  "mengapa",
  "kapan",
  "dimana",
  "mana",
  "siapa",
  "berapa",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "tersebut",
  "setiap",
  "lebih",
  "kurang",
  "paling",
  "sama",
  "berada",
  "menjadi",
  "diperlukan",
  "digunakan",
  "memberikan",
  "mendapatkan",
]);

/** Batas minimal catatan jawaban agar tombol contoh jawaban dapat dibuka. */
export const PRACTICE_DRAFT_MIN_CHARS = 15;
export const PRACTICE_DRAFT_MIN_WORDS = 3;

/** Kategori akurasi kesesuaian untuk tampilan badge yang dapat diakses. */
export type AccuracyCategory =
  | "Perlu Dilengkapi"
  | "Cukup Sesuai"
  | "Sangat Sesuai";

export interface PracticeValidation {
  isValid: boolean;
  nonSpaceChars: number;
  wordCount: number;
  minChars: number;
  minWords: number;
  hint: string;
}

export interface PracticeAccuracyResult {
  score: number; // 0-100
  category: AccuracyCategory;
  covered: string[]; // label konsep yang sudah tercakup
  missing: string[]; // label konsep yang masih perlu ditambahkan
  conceptCoverage: number; // 0-100
  tokenOverlap: number; // 0-100
}

/**
 * Validasi batas minimal draft catatan jawaban.
 * - Minimal 15 karakter non-spasi.
 * - Minimal 3 kata.
 */
export function isPracticeDraftValid(draft: string): PracticeValidation {
  const trimmed = draft.trim();
  const nonSpaceChars = draft.replace(/\s/g, "").length;
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).filter(Boolean).length;
  const isValid = nonSpaceChars >= PRACTICE_DRAFT_MIN_CHARS && wordCount >= PRACTICE_DRAFT_MIN_WORDS;

  return {
    isValid,
    nonSpaceChars,
    wordCount,
    minChars: PRACTICE_DRAFT_MIN_CHARS,
    minWords: PRACTICE_DRAFT_MIN_WORDS,
    hint: isValid
      ? "Catatan jawaban valid. Anda dapat membuka contoh jawaban."
      : `Isi catatan jawaban minimal ${PRACTICE_DRAFT_MIN_CHARS} karakter (${PRACTICE_DRAFT_MIN_WORDS} kata) untuk membuka contoh jawaban.`,
  };
}

/**
 * Ekstrak token kata bermakna dari teks setelah normalisasi huruf kecil,
 * penghapusan tanda baca, dan stopword removal Bahasa Indonesia.
 */
export function tokenizeMeaningful(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => word.length > 1 && !INDONESIAN_STOPWORDS.has(word));
}

/**
 * Hitung skor akurasi kesesuaian (0-100) secara deterministik.
 *
 * Rumus berbobot:
 * - Cakupan requiredConcepts: 70% (berapa banyak kelompok konsep yang setidaknya
 *   salah satu kata kunci/sinonimnya muncul dalam draft).
 * - Token overlap kata bermakna terhadap expectedAnswer: 30% (setara kata
 *   bermakna antara draft dan contoh jawaban).
 *
 * Hasil dibulatkan ke rentang 0-100. Sertakan daftar konsep yang sudah tercakup
 * dan yang masih perlu ditambahkan untuk ditampilkan melalui aria-live.
 */
export function computePracticeAccuracy(
  draft: string,
  expectedAnswer: string,
  requiredConcepts: { label: string; keywords: string[] }[]
): PracticeAccuracyResult {
  const draftLower = draft.toLowerCase();

  // ── Cakupan konsep kunci (70%) ─────────────────────────────────────────
  const covered: string[] = [];
  const missing: string[] = [];
  let coveredCount = 0;

  for (const concept of requiredConcepts) {
    const hasKeyword = concept.keywords.some((kw) =>
      draftLower.includes(kw.toLowerCase()),
    );
    if (hasKeyword) {
      covered.push(concept.label);
      coveredCount++;
    } else {
      missing.push(concept.label);
    }
  }

  const conceptCoverage =
    requiredConcepts.length > 0
      ? Math.round((coveredCount / requiredConcepts.length) * 100)
      : 100;

  // ── Overlap token kata bermakna terhadap expectedAnswer (30%) ──────────
  const expectedTokens = tokenizeMeaningful(expectedAnswer);
  const expectedSet = new Set(expectedTokens);
  const seenDraftTokens = new Set<string>();
  let overlapCount = 0;

  for (const token of tokenizeMeaningful(draft)) {
    if (expectedSet.has(token) && !seenDraftTokens.has(token)) {
      overlapCount++;
      seenDraftTokens.add(token);
    }
  }

  const tokenOverlap =
    expectedSet.size > 0 ? Math.round((overlapCount / expectedSet.size) * 100) : 0;

  // ── Skor gabungan ──────────────────────────────────────────────────────
  const score = Math.round(0.7 * conceptCoverage + 0.3 * tokenOverlap);
  const category = getAccuracyCategory(score);

  return { score, category, covered, missing, conceptCoverage, tokenOverlap };
}

/** Map skor ke kategori akurasi yang dapat diakses secara visual dan teks. */
export function getAccuracyCategory(score: number): AccuracyCategory {
  if (score < 40) return "Perlu Dilengkapi";
  if (score < 70) return "Cukup Sesuai";
  return "Sangat Sesuai";
}

/** Teks kategori akurasi untuk badge (dengan emoji opsional dihilangkan agar ringkas). */
export function getAccuracyCategoryLabel(category: AccuracyCategory): string {
  return category;
}
