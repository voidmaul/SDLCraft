import {
  quizQuestions,
  type QuizCompetency,
} from "../data/quizData";
import type { SdlcPhaseId } from "../data/sdlcData";
import { PASS_SCORE, type AnswerRecord } from "./scoreBadge";

/**
 * Pemetaan 5 kompetensi utama ke soal kuis (REQ-QZ-03).
 *
 * Setiap soal di `quizData.ts` sudah memiliki field `competency`; utilitas ini
 * mengubahnya menjadi skor akurasi per kompetensi untuk Skill Wheel dan
 * Personalized Learning Path.
 */
export interface CompetencyDefinition {
  key: QuizCompetency;
  /** Label panjang untuk tabel/fallback aksesibel. */
  label: string;
  /** Label pendek untuk sumbu radar chart. */
  shortLabel: string;
}

export const COMPETENCY_DEFINITIONS: readonly CompetencyDefinition[] = [
  {
    key: "requirements",
    label: "Requirements Elicitation",
    shortLabel: "Requirements",
  },
  { key: "design", label: "System Design", shortLabel: "Design" },
  { key: "qa", label: "Quality Assurance", shortLabel: "QA" },
  { key: "pm", label: "Project Management", shortLabel: "PM" },
  { key: "documentation", label: "Documentation", shortLabel: "Docs" },
] as const;

export const COMPETENCY_ORDER: readonly QuizCompetency[] =
  COMPETENCY_DEFINITIONS.map((definition) => definition.key);

/** Fase SDLC yang paling relevan untuk dipelajari ulang per kompetensi. */
export const COMPETENCY_PHASE_SUGGESTION: Record<QuizCompetency, SdlcPhaseId> = {
  requirements: "analysis",
  design: "design",
  qa: "testing",
  pm: "planning",
  documentation: "maintenance",
};

export interface CompetencyScore {
  key: QuizCompetency;
  label: string;
  shortLabel: string;
  correct: number;
  total: number;
  /** Akurasi 0-100 (dibulatkan). 0 bila belum ada soal terkait. */
  pct: number;
}

const QUESTION_COMPETENCY = new Map<number, QuizCompetency>(
  quizQuestions.map((question) => [question.id, question.competency]),
);

export function getCompetencyForQuestion(
  questionId: number,
): QuizCompetency | null {
  return QUESTION_COMPETENCY.get(questionId) ?? null;
}

/**
 * Hitung akurasi per kompetensi dari daftar jawaban.
 * Selalu mengembalikan kelima kompetensi (dengan total 0 bila tidak ada soal)
 * agar radar chart tetap memiliki 5 sumbu yang stabil.
 */
export function calculateCompetencyScores(
  answers: AnswerRecord[],
): CompetencyScore[] {
  const totals = new Map<QuizCompetency, { correct: number; total: number }>();
  COMPETENCY_ORDER.forEach((key) => totals.set(key, { correct: 0, total: 0 }));

  answers.forEach((answer) => {
    const competency = getCompetencyForQuestion(answer.questionId);
    if (!competency) return;
    const entry = totals.get(competency);
    if (!entry) return;
    entry.total += 1;
    if (answer.isCorrect) entry.correct += 1;
  });

  return COMPETENCY_DEFINITIONS.map((definition) => {
    const entry = totals.get(definition.key) ?? { correct: 0, total: 0 };
    return {
      key: definition.key,
      label: definition.label,
      shortLabel: definition.shortLabel,
      correct: entry.correct,
      total: entry.total,
      pct:
        entry.total > 0
          ? Math.round((entry.correct / entry.total) * 100)
          : 0,
    };
  });
}

/** Kompetensi yang perlu dipelajari ulang (akurasi < ambang, default 70%). */
export function getWeakCompetencies(
  scores: CompetencyScore[],
  threshold: number = PASS_SCORE,
): CompetencyScore[] {
  return scores
    .filter((score) => score.total > 0 && score.pct < threshold)
    .sort((a, b) => a.pct - b.pct);
}
