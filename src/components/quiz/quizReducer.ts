import type { AnswerRecord } from "../../utils/scoreBadge";
import { isQuizSessionExpired } from "../../utils/progressStorage";

export type QuizScreen = "idle" | "active" | "summary";
export type QuizPackage = "full" | "express" | "review";

export interface QuizSessionState {
  quizState: QuizScreen;
  currentIndex: number;
  /** Opsi utama terpilih (single-choice / opsi pertama SATA). */
  selectedOption: string | null;
  /** Opsi terpilih untuk SATA (dan single-choice sebagai satu elemen). */
  selectedOptions: string[];
  /** Pasangan terpilih untuk matching (`leftId` -> `rightId`). */
  selectedPairs: Record<string, string>;
  answered: boolean;
  /** True saat pengguna memakai kesempatan "Coba Jawab Lagi". */
  isRetrying: boolean;
  /** Hasil percobaan kedua: null (belum), true/false setelah submit. */
  retryResult: boolean | null;
  answers: AnswerRecord[];
  streak: number;
  lastUpdatedAt: number;
  /** "pre-assessment" bila kuis diikuti tanpa semua 7 fase ditandai paham. */
  mode: "normal" | "pre-assessment";
  /** Paket kuis aktif: full (20 soal), express (7 soal), atau review (soal lemah). */
  quizPackage: QuizPackage;
  /** Urutan id soal pada sesi ini (mendukung mode latihan soal lemah). */
  questionOrder: number[];
  /** Seed deterministik per sesi untuk mengacak urutan opsi tanpa memutasi bank soal. */
  sessionSeed: number;
}

export type QuizAction =
  | {
      type: "START";
      mode?: "normal" | "pre-assessment";
      quizPackage?: QuizPackage;
      order?: number[];
      seed?: number;
    }
  | { type: "SELECT"; optionId: string }
  | { type: "TOGGLE_OPTION"; optionId: string }
  | { type: "SET_PAIR"; leftId: string; rightId: string }
  | {
      type: "SUBMIT";
      questionId: number;
      phaseId: string;
      isCorrect: boolean;
      selectedOptionIds: string[];
      selectedPairs: Record<string, string>;
    }
  | { type: "REATTEMPT" }
  | { type: "NEXT"; totalQuestions: number }
  /** Kembali ke idle tanpa menghapus hasil, agar bisa bolak-balik ke summary. */
  | { type: "RETRY" }
  /** Buka kembali layar hasil terakhir dari idle. */
  | { type: "VIEW_SUMMARY" };

export const initialQuizState: QuizSessionState = {
  quizState: "idle",
  currentIndex: 0,
  selectedOption: null,
  selectedOptions: [],
  selectedPairs: {},
  answered: false,
  isRetrying: false,
  retryResult: null,
  answers: [],
  streak: 0,
  lastUpdatedAt: Date.now(),
  mode: "normal",
  quizPackage: "full",
  questionOrder: [],
  sessionSeed: 1,
};

function serializeAnswer(
  optionIds: string[],
  pairs: Record<string, string>,
): string {
  if (Object.keys(pairs).length > 0) {
    const sorted = Object.keys(pairs)
      .sort()
      .reduce<Record<string, string>>((acc, key) => {
        acc[key] = pairs[key];
        return acc;
      }, {});
    return JSON.stringify(sorted);
  }
  return optionIds.join(",");
}

// Reducer murni: seluruh transisi state kuis terpusat di sini (tanpa ref,
// tanpa side effect). Efek suara dipicu terpisah di event handler komponen.
export function quizReducer(state: QuizSessionState, action: QuizAction): QuizSessionState {
  switch (action.type) {
    case "START":
      return {
        ...initialQuizState,
        quizState: "active",
        mode: action.mode ?? "normal",
        quizPackage: action.quizPackage ?? "full",
        questionOrder: action.order ?? [],
        sessionSeed:
          typeof action.seed === "number" && Number.isFinite(action.seed)
            ? Math.abs(Math.trunc(action.seed)) || 1
            : 1,
      };

    case "SELECT":
      if (state.quizState !== "active" || state.answered) return state;
      return {
        ...state,
        selectedOption: action.optionId,
        selectedOptions: [action.optionId],
      };

    case "TOGGLE_OPTION": {
      if (state.quizState !== "active" || state.answered) return state;
      const exists = state.selectedOptions.includes(action.optionId);
      const selectedOptions = exists
        ? state.selectedOptions.filter((id) => id !== action.optionId)
        : [...state.selectedOptions, action.optionId];
      return {
        ...state,
        selectedOptions,
        selectedOption: selectedOptions[0] ?? null,
      };
    }

    case "SET_PAIR":
      if (state.quizState !== "active" || state.answered) return state;
      return {
        ...state,
        selectedPairs: {
          ...state.selectedPairs,
          [action.leftId]: action.rightId,
        },
      };

    case "SUBMIT": {
      if (state.quizState !== "active" || state.answered) return state;
      const optionIds = action.selectedOptionIds;
      const pairs = action.selectedPairs;
      if (optionIds.length === 0 && Object.keys(pairs).length === 0) return state;

      const selectedOptionId = serializeAnswer(optionIds, pairs);
      const primaryOption = optionIds[0] ?? null;

      // Percobaan kedua: jangan menambah/mengubah AnswerRecord. Skor akhir
      // tetap dihitung dari percobaan pertama (firstAttemptCorrect).
      if (state.isRetrying) {
        return {
          ...state,
          answered: true,
          isRetrying: false,
          retryResult: action.isCorrect,
          selectedOption: primaryOption,
          selectedOptions: optionIds,
          selectedPairs: pairs,
        };
      }

      return {
        ...state,
        answered: true,
        retryResult: null,
        selectedOption: primaryOption,
        selectedOptions: optionIds,
        selectedPairs: pairs,
        streak: action.isCorrect ? state.streak + 1 : 0,
        answers: [
          ...state.answers,
          {
            questionId: action.questionId,
            phaseId: action.phaseId,
            selectedOptionId,
            selectedOptionIds: optionIds,
            selectedPairs: pairs,
            isCorrect: action.isCorrect,
            firstAttemptCorrect: action.isCorrect,
          },
        ],
      };
    }

    case "REATTEMPT": {
      if (state.quizState !== "active" || !state.answered || state.isRetrying) {
        return state;
      }
      if (state.retryResult !== null) return state;
      const last = state.answers[state.answers.length - 1];
      if (!last || last.isCorrect) return state;
      return {
        ...state,
        answered: false,
        isRetrying: true,
        selectedOption: null,
        selectedOptions: [],
        selectedPairs: {},
      };
    }

    case "NEXT":
      if (state.quizState !== "active" || !state.answered) return state;
      if (state.currentIndex < action.totalQuestions - 1) {
        return {
          ...state,
          currentIndex: state.currentIndex + 1,
          selectedOption: null,
          selectedOptions: [],
          selectedPairs: {},
          answered: false,
          isRetrying: false,
          retryResult: null,
        };
      }
      return { ...state, quizState: "summary" };

    case "RETRY":
      // Kembali ke layar awal tetapi pertahankan jawaban sesi terakhir agar
      // pengguna dapat membuka summary lagi (bolak-balik idle <-> summary).
      return {
        ...state,
        quizState: "idle",
        currentIndex: 0,
        selectedOption: null,
        selectedOptions: [],
        selectedPairs: {},
        answered: false,
        isRetrying: false,
        retryResult: null,
      };

    case "VIEW_SUMMARY": {
      if (state.quizState !== "idle" || state.answers.length === 0) return state;
      if (
        state.questionOrder.length > 0 &&
        state.answers.length !== state.questionOrder.length
      ) {
        return state;
      }
      return {
        ...state,
        quizState: "summary",
        currentIndex: Math.max(0, state.answers.length - 1),
      };
    }

    default:
      return state;
  }
}

// ── Validasi & normalisasi sesi tersimpan (localStorage) ────────────────────
// Mengembalikan null bila data rusak / tidak cocok dengan bank soal saat ini,
// sehingga aplikasi selalu jatuh kembali ke state idle yang bersih.
interface QuestionShape {
  id: number;
  phase: string;
  type?: "single-choice" | "sata" | "matching";
  correctOptionId?: string;
  correctOptionIds?: string[];
  correctPairs?: Record<string, string>;
  pairs?: { leftId: string; rightId: string }[];
  options: { id: string }[];
}

function normalizeStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => typeof item === "string")) return null;
  return value;
}

function normalizePairs(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const pairs: Record<string, string> = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val !== "string") return null;
    pairs[key] = val;
  }
  return pairs;
}

function evaluateStoredRecord(
  question: QuestionShape,
  record: Partial<AnswerRecord>,
): AnswerRecord | null {
  const type = question.type ?? "single-choice";
  const optionIds = new Set(question.options.map((opt) => opt.id));

  if (type === "sata") {
    const correctIds = question.correctOptionIds ?? (question.correctOptionId ? [question.correctOptionId] : []);
    const selected =
      normalizeStringArray(record.selectedOptionIds) ??
      (typeof record.selectedOptionId === "string"
        ? record.selectedOptionId.split(",").filter(Boolean)
        : null);
    if (!selected || selected.length === 0) return null;
    if (!selected.every((id) => optionIds.has(id))) return null;
    const correctSet = new Set(correctIds);
    const selectedSet = new Set(selected);
    let isCorrect = selectedSet.size === correctSet.size;
    if (isCorrect) {
      for (const id of correctSet) {
        if (!selectedSet.has(id)) {
          isCorrect = false;
          break;
        }
      }
    }
    return {
      questionId: question.id,
      phaseId: question.phase,
      selectedOptionId: selected.join(","),
      selectedOptionIds: selected,
      selectedPairs: {},
      isCorrect,
      firstAttemptCorrect: isCorrect,
    };
  }

  if (type === "matching") {
    const leftIds = new Set((question.pairs ?? []).map((pair) => pair.leftId));
    const rightIds = new Set((question.pairs ?? []).map((pair) => pair.rightId));
    let selected = normalizePairs(record.selectedPairs);
    if (!selected && typeof record.selectedOptionId === "string") {
      try {
        selected = normalizePairs(JSON.parse(record.selectedOptionId));
      } catch {
        selected = null;
      }
    }
    if (!selected) return null;
    const entries = Object.entries(selected);
    if (entries.length !== leftIds.size) return null;
    for (const [leftId, rightId] of entries) {
      if (!leftIds.has(leftId) || !rightIds.has(rightId)) return null;
    }
    const correctPairs = question.correctPairs ?? {};
    const isCorrect = entries.every(([leftId, rightId]) => correctPairs[leftId] === rightId);
    return {
      questionId: question.id,
      phaseId: question.phase,
      selectedOptionId: JSON.stringify(selected),
      selectedOptionIds: [],
      selectedPairs: selected,
      isCorrect,
      firstAttemptCorrect: isCorrect,
    };
  }

  if (
    typeof record.selectedOptionId !== "string" ||
    !optionIds.has(record.selectedOptionId)
  ) {
    return null;
  }
  const isCorrect = record.selectedOptionId === question.correctOptionId;
  return {
    questionId: question.id,
    phaseId: question.phase,
    selectedOptionId: record.selectedOptionId,
    selectedOptionIds: [record.selectedOptionId],
    selectedPairs: {},
    isCorrect,
    firstAttemptCorrect: isCorrect,
  };
}

export function restoreQuizSession(
  raw: string | null,
  questions: QuestionShape[]
): QuizSessionState | null {
  // TTL 30 hari: jika sesi tidak aktif lebih dari 30 hari, buang sesi kuis
  // namun data lain (bestScore, learnedPhases, dll.) tetap dipertahankan
  // oleh pemanggil melalui progressStorage terpisah.
  if (isQuizSessionExpired(raw)) return null;
  if (!raw || questions.length === 0) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<QuizSessionState>;
    const bankIds = new Set(questions.map((question) => question.id));

    // Backward-compatible: sesi lama tidak memiliki questionOrder, sehingga
    // memakai urutan bank soal penuh.
    let questionOrder = questions.map((question) => question.id);
    if (Array.isArray(parsed.questionOrder) && parsed.questionOrder.length > 0) {
      const order = parsed.questionOrder;
      if (
        !order.every(
          (id) => typeof id === "number" && Number.isInteger(id) && bankIds.has(id),
        ) ||
        new Set(order).size !== order.length
      ) {
        return null;
      }
      questionOrder = order;
    }
    const orderedQuestions = questionOrder.map(
      (id) => questions.find((question) => question.id === id)!,
    );
    const total = orderedQuestions.length;

    // "review" adalah state lama yang fiturnya sudah dihapus; sesi lama
    // dipulihkan sebagai summary agar pengguna tidak kehilangan hasil kuis.
    const rawQuizState = parsed.quizState as string | undefined;
    if (
      rawQuizState !== "active" &&
      rawQuizState !== "review" &&
      rawQuizState !== "summary"
    ) {
      return null;
    }
    const restoredQuizState: "active" | "summary" =
      rawQuizState === "active" ? "active" : "summary";
    if (!Array.isArray(parsed.answers)) return null;
    if (
      typeof parsed.currentIndex !== "number" ||
      !Number.isInteger(parsed.currentIndex) ||
      parsed.currentIndex < 0 ||
      parsed.currentIndex >= total
    ) {
      return null;
    }
    if (
      typeof parsed.lastUpdatedAt !== "number" ||
      !Number.isFinite(parsed.lastUpdatedAt)
    ) {
      return null;
    }

    // Validasi tiap rekaman jawaban terhadap bank soal saat ini, dan hitung
    // ulang isCorrect dari kunci jawaban (self-healing terhadap data usang).
    const answers: AnswerRecord[] = [];
    for (let i = 0; i < parsed.answers.length; i++) {
      const question = orderedQuestions[i];
      if (!question) return null;
      const record = parsed.answers[i] as Partial<AnswerRecord>;
      if (record.questionId !== question.id) return null;
      const normalized = evaluateStoredRecord(question, record);
      if (!normalized) return null;
      answers.push(normalized);
    }

    const currentIndex = parsed.currentIndex;
    const currentQuestion = orderedQuestions[currentIndex];
    let answered: boolean;
    let selectedOption: string | null;
    let selectedOptions: string[] = [];
    let selectedPairs: Record<string, string> = {};
    let isRetrying = false;
    let retryResult: boolean | null = null;

    if (restoredQuizState === "active") {
      // Jawaban tersimpan harus persis sampai soal berjalan (± soal yang
      // sedang dijawab namun belum dikonfirmasi).
      if (answers.length !== currentIndex && answers.length !== currentIndex + 1) return null;
      const lastStored = answers[answers.length - 1];
      // Re-attempt: answered=false namun jawaban pertama sudah tersimpan.
      const storedRetrying =
        parsed.isRetrying === true &&
        parsed.retryResult === null &&
        answers.length === currentIndex + 1 &&
        lastStored &&
        !lastStored.isCorrect;
      answered = !storedRetrying && answers.length === currentIndex + 1;
      if (storedRetrying) {
        isRetrying = true;
        selectedOption =
          typeof parsed.selectedOption === "string" &&
          currentQuestion.options.some((opt) => opt.id === parsed.selectedOption)
            ? parsed.selectedOption
            : null;
        const storedOptions = normalizeStringArray(parsed.selectedOptions);
        selectedOptions =
          storedOptions &&
          storedOptions.every((id) => currentQuestion.options.some((opt) => opt.id === id))
            ? storedOptions
            : selectedOption
              ? [selectedOption]
              : [];
        const storedPairs = normalizePairs(parsed.selectedPairs);
        const leftIds = new Set((currentQuestion.pairs ?? []).map((pair) => pair.leftId));
        const rightIds = new Set((currentQuestion.pairs ?? []).map((pair) => pair.rightId));
        selectedPairs =
          storedPairs &&
          Object.entries(storedPairs).every(
            ([leftId, rightId]) => leftIds.has(leftId) && rightIds.has(rightId),
          )
            ? storedPairs
            : {};
      } else if (answered) {
        const record = answers[currentIndex];
        selectedOption = record.selectedOptionIds?.[0] ?? null;
        selectedOptions = record.selectedOptionIds ?? [];
        selectedPairs = record.selectedPairs ?? {};
        if (parsed.retryResult === true || parsed.retryResult === false) {
          retryResult = parsed.retryResult;
        }
      } else {
        selectedOption =
          typeof parsed.selectedOption === "string" &&
          currentQuestion.options.some((opt) => opt.id === parsed.selectedOption)
            ? parsed.selectedOption
            : null;
        const storedOptions = normalizeStringArray(parsed.selectedOptions);
        selectedOptions =
          storedOptions && storedOptions.every((id) => currentQuestion.options.some((opt) => opt.id === id))
            ? storedOptions
            : selectedOption
              ? [selectedOption]
              : [];
        const storedPairs = normalizePairs(parsed.selectedPairs);
        const leftIds = new Set((currentQuestion.pairs ?? []).map((pair) => pair.leftId));
        const rightIds = new Set((currentQuestion.pairs ?? []).map((pair) => pair.rightId));
        selectedPairs =
          storedPairs &&
          Object.entries(storedPairs).every(
            ([leftId, rightId]) => leftIds.has(leftId) && rightIds.has(rightId),
          )
            ? storedPairs
            : {};
      }
    } else {
      // summary / review hanya valid jika seluruh soal telah dijawab.
      if (answers.length !== total || currentIndex !== total - 1) return null;
      answered = true;
      selectedOption = answers[currentIndex].selectedOptionIds?.[0] ?? null;
      selectedOptions = answers[currentIndex].selectedOptionIds ?? [];
      selectedPairs = answers[currentIndex].selectedPairs ?? {};
    }

    // Hitung ulang streak dari ekor jawaban benar beruntun.
    let streak = 0;
    for (let i = answers.length - 1; i >= 0 && answers[i].isCorrect; i--) streak++;

    const sessionSeed =
      typeof parsed.sessionSeed === "number" && Number.isFinite(parsed.sessionSeed)
        ? Math.abs(Math.trunc(parsed.sessionSeed)) || 1
        : 1;

    return {
      quizState: restoredQuizState,
      currentIndex,
      selectedOption,
      selectedOptions,
      selectedPairs,
      answered,
      isRetrying,
      retryResult,
      answers,
      streak,
      lastUpdatedAt: parsed.lastUpdatedAt,
      mode: parsed.mode === "pre-assessment" ? "pre-assessment" : "normal",
      quizPackage:
        parsed.quizPackage === "express" || parsed.quizPackage === "review"
          ? parsed.quizPackage
          : "full",
      questionOrder,
      sessionSeed,
    };
  } catch {
    return null;
  }
}
