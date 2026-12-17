import { Star, Target, BookOpen } from "lucide-react";

/** Ambang kelulusan tunggal yang dipakai kuis, confetti, dan lencana. */
export const PASS_SCORE = 70;

export interface AnswerRecord {
  questionId: number;
  phaseId: string;
  /** Representasi utama jawaban (single: id, SATA: id dipisah koma, matching: ringkasan). */
  selectedOptionId: string;
  /** Opsi terpilih untuk soal SATA. */
  selectedOptionIds?: string[];
  /** Pasangan terpilih untuk soal matching (`leftId` -> `rightId`). */
  selectedPairs?: Record<string, string>;
  /**
   * Benar/salah percobaan pertama. Nilai ini tidak berubah oleh re-attempt
   * sehingga skor akhir tetap adil (REQ-QZ-01).
   */
  isCorrect: boolean;
  /** Eksplisit menandai skor berbasis percobaan pertama. */
  firstAttemptCorrect?: boolean;
}

export interface ScoreBadge {
  label: string;
  subtitle: string;
  color: string;
  bg: string;
  border: string;
  dark: string;
  icon: React.ElementType;
  /** True bila skor memenuhi ambang kelulusan (PASS_SCORE). */
  passed: boolean;
}

export function isPassingScore(score: number): boolean {
  return score >= PASS_SCORE;
}

/**
 * Sub-tier lencana (REQ-GAM-01). `PASS_SCORE` tetap 70 sehingga tier di bawah
 * 70 tidak dianggap lulus, sedangkan tier 70+ dipecah lebih granular.
 */
export function getScoreBadge(score: number): ScoreBadge {
  if (score >= 86) {
    return {
      label: "Lead Solution Architect · Distinguished",
      subtitle: "Penguasaan arsitektur tingkat tinggi",
      color: "text-violet-700",
      bg: "bg-violet-50",
      border: "border-violet-900",
      dark: "bg-violet-900",
      icon: Star,
      passed: true,
    };
  }

  if (score >= 80) {
    return {
      label: "System Analyst · Proficient",
      subtitle: "Lulus - Analisis skenario matang",
      color: "text-indigo-700",
      bg: "bg-indigo-50",
      border: "border-indigo-900",
      dark: "bg-indigo-900",
      icon: Target,
      passed: true,
    };
  }

  if (score >= PASS_SCORE) {
    return {
      label: "System Analyst · Emerging",
      subtitle: "Lulus - Fondasi alur SDLC terbentuk",
      color: "text-sky-700",
      bg: "bg-sky-50",
      border: "border-sky-900",
      dark: "bg-sky-900",
      icon: Target,
      passed: true,
    };
  }

  if (score >= 60) {
    return {
      label: "Junior Analyst",
      subtitle: "Hampir lulus - butuh minimal 70%",
      color: "text-sky-700",
      bg: "bg-sky-50",
      border: "border-sky-900",
      dark: "bg-sky-900",
      icon: Target,
      passed: false,
    };
  }

  return {
    label: "SDLC Explorer",
    subtitle: "Fondasi awal - belum lulus",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-900",
    dark: "bg-amber-900",
    icon: BookOpen,
    passed: false,
  };
}
