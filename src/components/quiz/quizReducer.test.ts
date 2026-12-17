import { describe, it, expect } from "vitest";
import {
  quizReducer,
  initialQuizState,
  restoreQuizSession,
  type QuizSessionState,
} from "./quizReducer";

const questions = [
  {
    id: 1,
    phase: "planning",
    type: "single-choice" as const,
    correctOptionId: "b",
    options: [{ id: "a" }, { id: "b" }, { id: "c" }],
  },
  {
    id: 2,
    phase: "analysis",
    type: "sata" as const,
    correctOptionId: "a",
    correctOptionIds: ["a", "c"],
    options: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }],
  },
  {
    id: 3,
    phase: "testing",
    type: "matching" as const,
    correctOptionId: "r1",
    correctPairs: { p1: "r1", p2: "r2" },
    pairs: [
      { leftId: "p1", rightId: "r1" },
      { leftId: "p2", rightId: "r2" },
    ],
    options: [{ id: "r1" }, { id: "r2" }],
  },
  {
    id: 4,
    phase: "design",
    type: "single-choice" as const,
    correctOptionId: "a",
    options: [{ id: "a" }, { id: "b" }],
  },
];

function startState(order?: number[]): QuizSessionState {
  return quizReducer(initialQuizState, {
    type: "START",
    order: order ?? questions.map((q) => q.id),
  });
}

function answerSingle(
  state: QuizSessionState,
  question: (typeof questions)[number],
  optionId: string,
): QuizSessionState {
  let next = quizReducer(state, { type: "SELECT", optionId });
  next = quizReducer(next, {
    type: "SUBMIT",
    questionId: question.id,
    phaseId: question.phase,
    isCorrect: optionId === question.correctOptionId,
    selectedOptionIds: [optionId],
    selectedPairs: {},
  });
  return next;
}

describe("quizReducer", () => {
  it("START membuka sesi aktif dengan state bersih dan urutan soal", () => {
    const state = startState();
    expect(state.quizState).toBe("active");
    expect(state.currentIndex).toBe(0);
    expect(state.answers).toEqual([]);
    expect(state.streak).toBe(0);
    expect(state.questionOrder).toEqual([1, 2, 3, 4]);
    expect(state.selectedOptions).toEqual([]);
    expect(state.selectedPairs).toEqual({});
  });

  it("START mendukung subset urutan (mode latihan soal lemah)", () => {
    const state = startState([3, 1]);
    expect(state.questionOrder).toEqual([3, 1]);
  });

  it("SELECT memilih opsi, dan diabaikan setelah jawaban dikonfirmasi", () => {
    let state = startState();
    state = quizReducer(state, { type: "SELECT", optionId: "b" });
    expect(state.selectedOption).toBe("b");
    expect(state.selectedOptions).toEqual(["b"]);
    state = answerSingle(state, questions[0], "b");
    const unchanged = quizReducer(state, { type: "SELECT", optionId: "a" });
    expect(unchanged).toBe(state);
  });

  it("TOGGLE_OPTION menambah/menghapus pilihan SATA dan terkunci setelah submit", () => {
    let state = startState([2]);
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "c" });
    expect(state.selectedOptions).toEqual(["a", "c"]);
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    expect(state.selectedOptions).toEqual(["c"]);
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 2,
      phaseId: "analysis",
      isCorrect: false,
      selectedOptionIds: state.selectedOptions,
      selectedPairs: {},
    });
    const unchanged = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "b" });
    expect(unchanged).toBe(state);
  });

  it("SET_PAIR menyimpan pasangan matching dan terkunci setelah submit", () => {
    let state = startState([3]);
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p1", rightId: "r1" });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p2", rightId: "r2" });
    expect(state.selectedPairs).toEqual({ p1: "r1", p2: "r2" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 3,
      phaseId: "testing",
      isCorrect: true,
      selectedOptionIds: [],
      selectedPairs: state.selectedPairs,
    });
    const unchanged = quizReducer(state, {
      type: "SET_PAIR",
      leftId: "p1",
      rightId: "r2",
    });
    expect(unchanged).toBe(state);
  });

  it("SUBMIT tanpa pilihan diabaikan; submit ganda tidak menduplikasi jawaban", () => {
    let state = startState();
    expect(
      quizReducer(state, {
        type: "SUBMIT",
        questionId: 1,
        phaseId: "planning",
        isCorrect: false,
        selectedOptionIds: [],
        selectedPairs: {},
      }),
    ).toBe(state);
    state = answerSingle(state, questions[0], "b");
    expect(state.answers).toHaveLength(1);
    expect(state.answers[0].isCorrect).toBe(true);
    expect(state.answers[0].firstAttemptCorrect).toBe(true);
    expect(state.answers[0].phaseId).toBe("planning");
    expect(state.streak).toBe(1);
    const again = quizReducer(state, {
      type: "SUBMIT",
      questionId: 1,
      phaseId: "planning",
      isCorrect: true,
      selectedOptionIds: ["b"],
      selectedPairs: {},
    });
    expect(again).toBe(state);
  });

  it("SATA memakai pencocokan eksak (himpunan kunci harus sama persis)", () => {
    let state = startState([2]);
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 2,
      phaseId: "analysis",
      isCorrect: false,
      selectedOptionIds: ["a"],
      selectedPairs: {},
    });
    expect(state.answers[0].isCorrect).toBe(false);
    expect(state.answers[0].selectedOptionIds).toEqual(["a"]);
  });

  it("matching mencatat pasangan terpilih pada AnswerRecord", () => {
    let state = startState([3]);
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p1", rightId: "r1" });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p2", rightId: "r2" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 3,
      phaseId: "testing",
      isCorrect: true,
      selectedOptionIds: [],
      selectedPairs: state.selectedPairs,
    });
    expect(state.answers[0].selectedPairs).toEqual({ p1: "r1", p2: "r2" });
    expect(state.answers[0].isCorrect).toBe(true);
  });

  it("REATTEMPT memberi satu kesempatan ulang tanpa mengubah skor percobaan pertama", () => {
    let state = startState([1]);
    state = answerSingle(state, questions[0], "a"); // salah, kunci b
    expect(state.answers).toHaveLength(1);
    expect(state.answers[0].isCorrect).toBe(false);

    state = quizReducer(state, { type: "REATTEMPT" });
    expect(state.answered).toBe(false);
    expect(state.isRetrying).toBe(true);
    expect(state.answers).toHaveLength(1);
    expect(state.answers[0].isCorrect).toBe(false);

    state = quizReducer(state, { type: "SELECT", optionId: "b" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 1,
      phaseId: "planning",
      isCorrect: true,
      selectedOptionIds: ["b"],
      selectedPairs: {},
    });
    expect(state.retryResult).toBe(true);
    expect(state.answers).toHaveLength(1);
    expect(state.answers[0].isCorrect).toBe(false);
    expect(state.answers[0].firstAttemptCorrect).toBe(false);

    // Tidak bisa re-attempt lagi setelah percobaan kedua.
    const noMore = quizReducer(state, { type: "REATTEMPT" });
    expect(noMore).toBe(state);
  });

  it("streak bertambah saat benar beruntun dan reset saat salah", () => {
    let state = startState();
    state = answerSingle(state, questions[0], "b"); // benar
    expect(state.streak).toBe(1);
    state = quizReducer(state, { type: "NEXT", totalQuestions: 4 });
    state = quizReducer(state, { type: "SELECT", optionId: "a" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 2,
      phaseId: "analysis",
      isCorrect: false, // SATA kurang lengkap -> salah
      selectedOptionIds: ["a"],
      selectedPairs: {},
    });
    expect(state.streak).toBe(0);
    state = quizReducer(state, { type: "NEXT", totalQuestions: 4 });
    state = answerSingle(state, questions[3], "a"); // benar
    expect(state.streak).toBe(1);
  });

  it("NEXT maju ke soal berikut, reset pilihan, dan di soal terakhir membuka summary", () => {
    let state = startState([1, 4]);
    state = answerSingle(state, questions[0], "b");
    state = quizReducer(state, { type: "NEXT", totalQuestions: 2 });
    expect(state.currentIndex).toBe(1);
    expect(state.selectedOption).toBeNull();
    expect(state.selectedOptions).toEqual([]);
    expect(state.answered).toBe(false);
    state = answerSingle(state, questions[3], "a");
    state = quizReducer(state, { type: "NEXT", totalQuestions: 2 });
    expect(state.quizState).toBe("summary");
  });

  it("RETRY kembali ke idle tanpa menghapus hasil; VIEW_SUMMARY membuka hasil lagi", () => {
    let state = startState([1, 4]);
    state = answerSingle(state, questions[0], "b");
    state = quizReducer(state, { type: "NEXT", totalQuestions: 2 });
    state = answerSingle(state, questions[3], "a");
    state = quizReducer(state, { type: "NEXT", totalQuestions: 2 });
    expect(state.quizState).toBe("summary");

    const idle = quizReducer(state, { type: "RETRY" });
    expect(idle.quizState).toBe("idle");
    expect(idle.answers).toHaveLength(2);
    expect(idle.questionOrder).toEqual([1, 4]);
    expect(idle.answered).toBe(false);
    expect(idle.selectedOptions).toEqual([]);

    const backToSummary = quizReducer(idle, { type: "VIEW_SUMMARY" });
    expect(backToSummary.quizState).toBe("summary");
    expect(backToSummary.currentIndex).toBe(1);
    expect(backToSummary.answers).toHaveLength(2);

    // Mulai kuis baru tetap membersihkan hasil lama.
    const fresh = quizReducer(idle, { type: "START", order: [1] });
    expect(fresh.answers).toEqual([]);

    // VIEW_SUMMARY diabaikan saat tidak ada hasil atau saat sesi aktif.
    expect(quizReducer(initialQuizState, { type: "VIEW_SUMMARY" })).toBe(
      initialQuizState,
    );
    expect(quizReducer(fresh, { type: "VIEW_SUMMARY" })).toBe(fresh);
  });
});

describe("restoreQuizSession", () => {
  it("mengembalikan null untuk data kosong / rusak / state idle", () => {
    expect(restoreQuizSession(null, questions)).toBeNull();
    expect(restoreQuizSession("bukan-json", questions)).toBeNull();
    expect(restoreQuizSession(JSON.stringify(initialQuizState), questions)).toBeNull();
  });

  it("menyimpan sessionSeed dari aksi START dan fallback ke 1 bila tidak dikirim", () => {
    const withSeed = quizReducer(initialQuizState, { type: "START", seed: 4242 });
    expect(withSeed.sessionSeed).toBe(4242);

    const withoutSeed = quizReducer(initialQuizState, { type: "START" });
    expect(withoutSeed.sessionSeed).toBe(1);
  });

  it("memulihkan sesi aktif single-choice di tengah kuis (round-trip)", () => {
    let state = startState();
    state = answerSingle(state, questions[0], "b");
    state = quizReducer(state, { type: "NEXT", totalQuestions: 4 });
    state = quizReducer(state, { type: "SELECT", optionId: "a" });
    const restored = restoreQuizSession(JSON.stringify(state), questions);
    expect(restored).toEqual(state);
  });

  it("memulihkan sesi SATA dan matching dengan urutan subset", () => {
    let state = startState([2, 3]);
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "c" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 2,
      phaseId: "analysis",
      isCorrect: true,
      selectedOptionIds: ["a", "c"],
      selectedPairs: {},
    });
    state = quizReducer(state, { type: "NEXT", totalQuestions: 2 });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p1", rightId: "r1" });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p2", rightId: "r2" });
    const restored = restoreQuizSession(JSON.stringify(state), questions);
    expect(restored).not.toBeNull();
    expect(restored!.questionOrder).toEqual([2, 3]);
    expect(restored!.answers[0].selectedOptionIds).toEqual(["a", "c"]);
    expect(restored!.selectedPairs).toEqual({ p1: "r1", p2: "r2" });
  });

  it("memulihkan status re-attempt (jawaban pertama tetap tersimpan)", () => {
    let state = startState([1]);
    state = answerSingle(state, questions[0], "a");
    state = quizReducer(state, { type: "REATTEMPT" });
    state = quizReducer(state, { type: "SELECT", optionId: "b" });
    const restored = restoreQuizSession(JSON.stringify(state), questions);
    expect(restored).not.toBeNull();
    expect(restored!.isRetrying).toBe(true);
    expect(restored!.answered).toBe(false);
    expect(restored!.answers).toHaveLength(1);
    expect(restored!.answers[0].isCorrect).toBe(false);
  });

  it("kompatibel dengan sesi lama tanpa questionOrder/field tipe baru", () => {
    const legacy = {
      quizState: "active",
      currentIndex: 1,
      selectedOption: null,
      answered: false,
      answers: [
        { questionId: 1, selectedOptionId: "b", isCorrect: false },
      ],
      streak: 99,
      lastUpdatedAt: Date.now(),
    };
    const restored = restoreQuizSession(JSON.stringify(legacy), questions);
    expect(restored).not.toBeNull();
    expect(restored!.questionOrder).toEqual([1, 2, 3, 4]);
    expect(restored!.answers[0].isCorrect).toBe(true);
    expect(restored!.answers[0].firstAttemptCorrect).toBe(true);
    expect(restored!.streak).toBe(1);
    expect(restored!.isRetrying).toBe(false);
    expect(restored!.retryResult).toBeNull();
  });

  it("menghitung ulang isCorrect dan streak dari kunci jawaban (self-healing)", () => {
    const tampered = {
      quizState: "active",
      currentIndex: 1,
      selectedOption: null,
      answered: false,
      answers: [
        { questionId: 1, selectedOptionId: "b", isCorrect: false },
      ],
      streak: 99,
      lastUpdatedAt: Date.now(),
    };
    const restored = restoreQuizSession(JSON.stringify(tampered), questions);
    expect(restored).not.toBeNull();
    expect(restored!.answers[0].isCorrect).toBe(true);
    expect(restored!.streak).toBe(1);
  });

  it("menolak sesi yang tidak cocok dengan bank soal", () => {
    const mismatch = {
      quizState: "active",
      currentIndex: 0,
      selectedOption: null,
      answered: false,
      answers: [{ questionId: 99, selectedOptionId: "b", isCorrect: true }],
      streak: 1,
      lastUpdatedAt: Date.now(),
    };
    expect(restoreQuizSession(JSON.stringify(mismatch), questions)).toBeNull();
  });

  it("menolak questionOrder yang berisi id tidak dikenal atau duplikat", () => {
    const state = startState([1]);
    expect(
      restoreQuizSession(
        JSON.stringify({ ...state, questionOrder: [1, 99] }),
        questions,
      ),
    ).toBeNull();
    expect(
      restoreQuizSession(
        JSON.stringify({ ...state, questionOrder: [1, 1] }),
        questions,
      ),
    ).toBeNull();
  });

  it("menolak summary dengan jawaban belum lengkap", () => {
    const incomplete = {
      quizState: "summary",
      currentIndex: 2,
      selectedOption: "c",
      answered: true,
      answers: [{ questionId: 1, selectedOptionId: "b", isCorrect: true }],
      streak: 1,
      lastUpdatedAt: Date.now(),
    };
    expect(restoreQuizSession(JSON.stringify(incomplete), questions)).toBeNull();
  });

  it("memulihkan sesi summary lengkap dengan streak terhitung ulang", () => {
    let state = startState([1, 2, 3]);
    state = answerSingle(state, questions[0], "a"); // salah
    state = quizReducer(state, { type: "NEXT", totalQuestions: 3 });
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "a" });
    state = quizReducer(state, { type: "TOGGLE_OPTION", optionId: "c" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 2,
      phaseId: "analysis",
      isCorrect: true,
      selectedOptionIds: ["a", "c"],
      selectedPairs: {},
    });
    state = quizReducer(state, { type: "NEXT", totalQuestions: 3 });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p1", rightId: "r1" });
    state = quizReducer(state, { type: "SET_PAIR", leftId: "p2", rightId: "r2" });
    state = quizReducer(state, {
      type: "SUBMIT",
      questionId: 3,
      phaseId: "testing",
      isCorrect: true,
      selectedOptionIds: [],
      selectedPairs: { p1: "r1", p2: "r2" },
    });
    state = quizReducer(state, { type: "NEXT", totalQuestions: 3 });
    expect(state.quizState).toBe("summary");
    const restored = restoreQuizSession(JSON.stringify(state), questions);
    expect(restored).toEqual(state);
    expect(restored!.streak).toBe(2);

    // State "review" dari versi lama (fitur sudah dihapus) dipulihkan sebagai summary.
    const legacyReview = restoreQuizSession(
      JSON.stringify({ ...state, quizState: "review" }),
      questions,
    );
    expect(legacyReview).not.toBeNull();
    expect(legacyReview!.quizState).toBe("summary");
  });
});
