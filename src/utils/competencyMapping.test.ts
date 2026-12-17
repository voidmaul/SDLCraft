import { describe, it, expect } from "vitest";
import {
  COMPETENCY_ORDER,
  calculateCompetencyScores,
  getCompetencyForQuestion,
  getWeakCompetencies,
  getRecommendedPhaseForCompetency,
} from "./competencyMapping";
import type { AnswerRecord } from "./scoreBadge";

function answer(questionId: number, isCorrect: boolean): AnswerRecord {
  return {
    questionId,
    phaseId: "analysis",
    selectedOptionId: "a",
    isCorrect,
    firstAttemptCorrect: isCorrect,
  };
}

describe("competencyMapping", () => {
  it("memetakan soal ke kompetensinya", () => {
    expect(getCompetencyForQuestion(1)).toBe("requirements");
    expect(getCompetencyForQuestion(5)).toBe("design");
    expect(getCompetencyForQuestion(7)).toBe("qa");
    expect(getCompetencyForQuestion(2)).toBe("pm");
    expect(getCompetencyForQuestion(14)).toBe("documentation");
    expect(getCompetencyForQuestion(9999)).toBeNull();
  });

  it("selalu mengembalikan 5 kompetensi berurutan dengan label lengkap", () => {
    const scores = calculateCompetencyScores([]);
    expect(scores).toHaveLength(5);
    expect(scores.map((score) => score.key)).toEqual([...COMPETENCY_ORDER]);
    expect(scores.map((score) => score.label)).toEqual([
      "Requirements Elicitation",
      "System Design",
      "Quality Assurance",
      "Project Management",
      "Documentation",
    ]);
    scores.forEach((score) => {
      expect(score.total).toBe(0);
      expect(score.pct).toBe(0);
    });
  });

  it("menghitung akurasi per kompetensi dari jawaban", () => {
    // Soal 1, 3, 12 berkompetensi requirements; soal 5, 18 berkompetensi design.
    const scores = calculateCompetencyScores([
      answer(1, true),
      answer(3, false),
      answer(12, true),
      answer(5, true), // design
      answer(18, false), // design
      answer(7, true), // qa
      answer(7, false), // qa
      answer(2, true), // pm
      answer(14, true), // documentation
    ]);

    const byKey = Object.fromEntries(scores.map((score) => [score.key, score]));

    expect(byKey.requirements).toMatchObject({ correct: 2, total: 3, pct: 67 });
    expect(byKey.design).toMatchObject({ correct: 1, total: 2, pct: 50 });
    expect(byKey.qa).toMatchObject({ correct: 1, total: 2, pct: 50 });
    expect(byKey.pm).toMatchObject({ correct: 1, total: 1, pct: 100 });
    expect(byKey.documentation).toMatchObject({ correct: 1, total: 1, pct: 100 });
  });

  it("membulatkan persentase dan mengabaikan soal tak dikenal", () => {
    const scores = calculateCompetencyScores([
      answer(1, true),
      answer(3, true),
      answer(12, false), // requirements 2/3 -> 67
      answer(9999, false), // diabaikan
    ]);
    const requirements = scores.find((score) => score.key === "requirements");
    expect(requirements?.pct).toBe(67);
  });

  it("getWeakCompetencies hanya mengambil skor < ambang dan terurut naik", () => {
    const scores = calculateCompetencyScores([
      answer(1, true),
      answer(3, false), // requirements 50
      answer(5, false), // design 0
      answer(7, true), // qa 100
    ]);
    const weak = getWeakCompetencies(scores);
    expect(weak.map((score) => score.key)).toEqual(["design", "requirements"]);
    expect(weak.every((score) => score.pct < 70)).toBe(true);

    // Kompetensi tanpa soal tidak dianggap lemah.
    expect(weak.some((score) => score.key === "documentation")).toBe(false);
  });

  it("getWeakCompetencies menerima ambang kustom", () => {
    const scores = calculateCompetencyScores([answer(1, true), answer(3, false)]);
    expect(getWeakCompetencies(scores, 60).map((score) => score.key)).toEqual([
      "requirements",
    ]);
    expect(getWeakCompetencies(scores, 40)).toHaveLength(0);
  });

  it("getRecommendedPhaseForCompetency memilih fase aktual dari jawaban salah", () => {
    // Soal 14 berkompetensi documentation di fase analysis (bukan maintenance).
    const phase = getRecommendedPhaseForCompetency("documentation", [
      answer(14, false),
    ]);
    expect(phase).toBe("analysis");
  });

  it("getRecommendedPhaseForCompetency memakai peta statis sebagai cadangan jika tidak ada jawaban salah SDLC", () => {
    // Soal 16 berfase "Roles & Collaboration" (non-SDLC), sehingga jatuh ke cadangan pm -> planning.
    expect(getRecommendedPhaseForCompetency("pm", [answer(16, false)])).toBe("planning");
    expect(getRecommendedPhaseForCompetency("documentation", [])).toBe("maintenance");
  });
});
