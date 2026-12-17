import type { MatchingPair, QuizOption } from "../data/quizData";

export interface ShuffledMatchingRightOption {
  rightId: string;
  rightText: string;
}

/**
 * Generator angka acak semu deterministik (Mulberry32).
 * Mengembalikan fungsi penghasil angka pecahan di rentang [0, 1).
 */
export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Menggabungkan sessionSeed dan questionId menjadi satu seed 32-bit deterministik.
 */
export function deriveQuestionSeed(sessionSeed: number, questionId: number): number {
  const mixed = Math.imul((sessionSeed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(questionId >>> 0, 0xc2b2ae35);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

/**
 * Pengacakan Fisher-Yates murni yang tidak memutasi array masukan.
 */
export function shuffleArray<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  const nextRandom = createMulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Mengacak urutan tampilan opsi soal single-choice dan SATA secara deterministik
 * berdasarkan kombinasi sessionSeed dan questionId.
 */
export function shuffleQuestionOptions(
  options: readonly QuizOption[],
  sessionSeed: number,
  questionId: number,
): QuizOption[] {
  return shuffleArray(options, deriveQuestionSeed(sessionSeed, questionId));
}

/**
 * Mengacak urutan daftar pilihan sisi kanan (rightId dan rightText) pada soal
 * matching secara deterministik, sementara urutan baris pernyataan sisi kiri tetap stabil.
 */
export function shuffleMatchingRightOptions(
  pairs: readonly MatchingPair[],
  sessionSeed: number,
  questionId: number,
): ShuffledMatchingRightOption[] {
  const rightOptions: ShuffledMatchingRightOption[] = pairs.map((pair) => ({
    rightId: pair.rightId,
    rightText: pair.rightText,
  }));
  return shuffleArray(rightOptions, deriveQuestionSeed(sessionSeed, questionId));
}

/**
 * Mengubah indeks tampilan (0, 1, 2, ...) menjadi huruf label visual ("A", "B", "C", ...).
 */
export function getOptionDisplayLabel(index: number): string {
  return String.fromCharCode(65 + index);
}
