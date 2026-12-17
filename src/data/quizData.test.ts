import { describe, it, expect } from "vitest";
import {
  quizQuestions,
  EXPRESS_QUIZ_QUESTION_IDS,
  getQuizPhaseLabel,
  getCorrectOptionIds,
  evaluateQuizAnswer,
  type QuizPhase,
  type QuizCompetency,
  type QuizDifficulty,
  type QuizQuestionType,
} from "./quizData";
import { matcherQuestions } from "./comparisonData";

const SDLC_PHASES: QuizPhase[] = [
  "planning",
  "analysis",
  "design",
  "development",
  "testing",
  "deployment",
  "maintenance",
];

const ALLOWED_PHASES = new Set<QuizPhase>([
  ...SDLC_PHASES,
  "Model Selection",
  "Roles & Collaboration",
]);
const ALLOWED_TYPES: QuizQuestionType[] = ["single-choice", "sata", "matching"];
const ALLOWED_DIFFICULTIES: QuizDifficulty[] = ["easy", "medium", "hard", "expert"];
const ALLOWED_COMPETENCIES: QuizCompetency[] = [
  "requirements",
  "design",
  "qa",
  "pm",
  "documentation",
];

describe("integritas bank soal kuis", () => {
  it("memiliki tepat 20 soal dengan id unik 1-20", () => {
    expect(quizQuestions).toHaveLength(20);
    const ids = quizQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1),
    );
  });

  it("setiap soal memiliki metadata tipe, kesulitan, dan kompetensi yang valid", () => {
    quizQuestions.forEach((q) => {
      expect(ALLOWED_TYPES).toContain(q.type);
      expect(ALLOWED_DIFFICULTIES).toContain(q.difficulty);
      expect(ALLOWED_COMPETENCIES).toContain(q.competency);
    });
  });

  it("memiliki variasi tipe: minimal 3 SATA dan 2 matching", () => {
    const count = (type: QuizQuestionType) =>
      quizQuestions.filter((q) => q.type === type).length;
    expect(count("single-choice")).toBeGreaterThan(0);
    expect(count("sata")).toBeGreaterThanOrEqual(3);
    expect(count("matching")).toBeGreaterThanOrEqual(2);
  });

  it("mendistribusikan kesulitan berjenjang: 5 easy, 5 medium, 5 hard, 5 expert", () => {
    const byDifficulty = (difficulty: QuizDifficulty) =>
      quizQuestions.filter((q) => q.difficulty === difficulty).length;
    ALLOWED_DIFFICULTIES.forEach((difficulty) => {
      expect(byDifficulty(difficulty)).toBe(5);
    });
    // Nomor 1-5 C1, 6-10 C2, 11-15 C3, 16-20 C4-C5.
    expect(quizQuestions.slice(0, 5).every((q) => q.difficulty === "easy")).toBe(true);
    expect(quizQuestions.slice(5, 10).every((q) => q.difficulty === "medium")).toBe(true);
    expect(quizQuestions.slice(10, 15).every((q) => q.difficulty === "hard")).toBe(true);
    expect(quizQuestions.slice(15, 20).every((q) => q.difficulty === "expert")).toBe(true);
  });

  it("mencakup kelima kompetensi dan ketujuh fase SDLC", () => {
    const competencies = new Set(quizQuestions.map((q) => q.competency));
    ALLOWED_COMPETENCIES.forEach((competency) => {
      expect(competencies.has(competency)).toBe(true);
    });
    const covered = new Set(quizQuestions.map((q) => q.phase));
    SDLC_PHASES.forEach((phase) => {
      expect(covered.has(phase)).toBe(true);
      expect(quizQuestions.filter((q) => q.phase === phase).length).toBeGreaterThanOrEqual(2);
    });
    ALLOWED_COMPETENCIES.forEach((competency) => {
      expect(
        quizQuestions.filter((q) => q.competency === competency).length,
      ).toBeGreaterThanOrEqual(3);
    });
  });

  it("seluruh soal SATA memiliki correctOptionRationales lengkap untuk semua kunci benarnya", () => {
    quizQuestions
      .filter((q) => q.type === "sata")
      .forEach((q) => {
        const correctIds = getCorrectOptionIds(q);
        expect(q.correctOptionRationales).toBeDefined();
        correctIds.forEach((id) => {
          expect(q.correctOptionRationales?.[id]?.trim().length ?? 0).toBeGreaterThan(0);
        });
      });
  });

  it("EXPRESS_QUIZ_QUESTION_IDS berisi 7 soal unik yang mewakili 7 fase SDLC berbeda", () => {
    expect(EXPRESS_QUIZ_QUESTION_IDS).toHaveLength(7);
    expect(new Set(EXPRESS_QUIZ_QUESTION_IDS).size).toBe(7);
    const expressQuestions = EXPRESS_QUIZ_QUESTION_IDS.map((id) =>
      quizQuestions.find((q) => q.id === id),
    );
    expect(expressQuestions.every(Boolean)).toBe(true);
    const phases = new Set(expressQuestions.map((q) => q!.phase));
    expect(phases.size).toBe(7);
    SDLC_PHASES.forEach((phase) => {
      expect(phases.has(phase)).toBe(true);
    });
    expressQuestions.forEach((q) => {
      expect(q!.type).toBe("single-choice");
      expect(["easy", "medium"]).toContain(q!.difficulty);
    });
  });

  it("setiap soal memiliki skenario, pertanyaan, hint, dan pembahasan tidak kosong", () => {
    quizQuestions.forEach((q) => {
      expect(q.scenario.trim().length).toBeGreaterThan(0);
      expect(q.question.trim().length).toBeGreaterThan(0);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
      expect(q.hint?.trim().length ?? 0).toBeGreaterThan(0);
      expect(ALLOWED_PHASES.has(q.phase)).toBe(true);
    });
  });

  it("single-choice: kunci ada di options dan semua pengecoh dijelaskan", () => {
    quizQuestions
      .filter((q) => q.type === "single-choice")
      .forEach((q) => {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.options.some((opt) => opt.id === q.correctOptionId)).toBe(true);
        const wrongIds = q.options
          .filter((opt) => opt.id !== q.correctOptionId)
          .map((opt) => opt.id)
          .sort();
        expect(Object.keys(q.wrongExplanations).sort()).toEqual(wrongIds);
        wrongIds.forEach((id) => {
          expect(q.wrongExplanations[id].trim().length).toBeGreaterThan(0);
        });
      });
  });

  it("SATA: minimal dua kunci valid dan semua opsi non-kunci dijelaskan", () => {
    quizQuestions
      .filter((q) => q.type === "sata")
      .forEach((q) => {
        const correctIds = q.correctOptionIds ?? [];
        expect(correctIds.length).toBeGreaterThanOrEqual(2);
        const optionIds = new Set(q.options.map((opt) => opt.id));
        correctIds.forEach((id) => expect(optionIds.has(id)).toBe(true));
        expect(new Set(correctIds).size).toBe(correctIds.length);
        const wrongIds = q.options
          .filter((opt) => !correctIds.includes(opt.id))
          .map((opt) => opt.id)
          .sort();
        expect(Object.keys(q.wrongExplanations).sort()).toEqual(wrongIds);
        wrongIds.forEach((id) => {
          expect(q.wrongExplanations[id].trim().length).toBeGreaterThan(0);
        });
      });
  });

  it("matching: pasangan lengkap, unik, dan setiap sisi kiri punya penjelasan", () => {
    quizQuestions
      .filter((q) => q.type === "matching")
      .forEach((q) => {
        const pairs = q.pairs ?? [];
        expect(pairs.length).toBeGreaterThanOrEqual(3);
        const leftIds = pairs.map((pair) => pair.leftId);
        const rightIds = pairs.map((pair) => pair.rightId);
        expect(new Set(leftIds).size).toBe(leftIds.length);
        expect(new Set(rightIds).size).toBe(rightIds.length);
        expect(q.correctPairs).toBeDefined();
        leftIds.forEach((leftId) => {
          const rightId = q.correctPairs?.[leftId];
          expect(rightId).toBeDefined();
          expect(rightIds).toContain(rightId);
          expect(q.wrongExplanations[leftId]?.trim().length ?? 0).toBeGreaterThan(0);
        });
        expect(Object.keys(q.correctPairs ?? {}).sort()).toEqual([...leftIds].sort());
      });
  });

  it("evaluator: single-choice, SATA eksak, dan matching", () => {
    const single = quizQuestions.find((q) => q.type === "single-choice")!;
    expect(
      evaluateQuizAnswer(single, { optionIds: [single.correctOptionId], pairs: {} }),
    ).toBe(true);
    expect(evaluateQuizAnswer(single, { optionIds: [], pairs: {} })).toBe(false);

    const sata = quizQuestions.find((q) => q.type === "sata")!;
    const sataCorrect = sata.correctOptionIds ?? [];
    expect(
      evaluateQuizAnswer(sata, { optionIds: sataCorrect, pairs: {} }),
    ).toBe(true);
    // Kebijakan eksak: kurang satu atau kelebihan satu opsi dianggap salah.
    expect(
      evaluateQuizAnswer(sata, { optionIds: sataCorrect.slice(1), pairs: {} }),
    ).toBe(false);
    const extra = sata.options.find((opt) => !sataCorrect.includes(opt.id))!;
    expect(
      evaluateQuizAnswer(sata, {
        optionIds: [...sataCorrect, extra.id],
        pairs: {},
      }),
    ).toBe(false);

    const matching = quizQuestions.find((q) => q.type === "matching")!;
    expect(
      evaluateQuizAnswer(matching, { optionIds: [], pairs: matching.correctPairs! }),
    ).toBe(true);
    const [firstLeft] = Object.keys(matching.correctPairs!);
    expect(
      evaluateQuizAnswer(matching, {
        optionIds: [],
        pairs: { ...matching.correctPairs!, [firstLeft]: "r-tidak-ada" },
      }),
    ).toBe(false);
  });

  it("getCorrectOptionIds mengembalikan kunci sesuai tipe", () => {
    quizQuestions.forEach((q) => {
      const ids = getCorrectOptionIds(q);
      expect(ids.length).toBeGreaterThan(0);
      if (q.type === "matching") {
        expect(ids).toEqual(Object.values(q.correctPairs ?? {}));
      } else if (q.type === "sata") {
        expect(ids).toEqual(q.correctOptionIds);
      } else {
        expect(ids).toEqual([q.correctOptionId]);
      }
    });
  });

  it("setiap phase memiliki label tampilan yang tidak kosong", () => {
    quizQuestions.forEach((q) => {
      expect(getQuizPhaseLabel(q.phase).trim().length).toBeGreaterThan(0);
    });
    expect(getQuizPhaseLabel("Model Selection")).toBe("Model Selection");
  });

  it("matcherQuestions memakai value valid dan id unik", () => {
    const ids = matcherQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    matcherQuestions.forEach((q) => {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      q.options.forEach((opt) => {
        expect(["waterfall", "agile"]).toContain(opt.value);
      });
    });
  });
});
