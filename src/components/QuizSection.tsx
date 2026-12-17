import { useState, useEffect, useReducer, useMemo } from "react";
import { m, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ChevronRight,
  Trophy,
  AlertCircle,
  ArrowLeft,
  User,
  RotateCcw,
} from "lucide-react";
import {
  quizQuestions,
  EXPRESS_QUIZ_QUESTION_IDS,
  getQuizPhaseLabel,
  getCorrectOptionIds,
  evaluateQuizAnswer,
  type QuizQuestion,
} from "../data/quizData";
import { sdlcPhases } from "../data/sdlcData";
import { useAudio } from "../hooks/useAudio";
import { OptionButton } from "./quiz/OptionButton";
import { FeedbackCard } from "./quiz/FeedbackCard";
import { StreakBanner } from "./quiz/StreakBanner";
import { SummaryScreen } from "./quiz/SummaryScreen";
import {
  getOptionDisplayLabel,
  shuffleMatchingRightOptions,
  shuffleQuestionOptions,
} from "../utils/quizShuffle";
import {
  quizReducer,
  initialQuizState,
  restoreQuizSession,
} from "./quiz/quizReducer";
import {
  getItem,
  setItem,
  removeItem,
  STORAGE_KEYS,
  loadQuestionHistory,
  recordQuestionAttempt,
  getQuestionsNeedingReview,
} from "../utils/progressStorage";

const SESSION_KEY = STORAGE_KEYS.QUIZ_SESSION;
const BEST_SCORE_KEY = STORAGE_KEYS.BEST_SCORE;
const USER_NAME_KEY = STORAGE_KEYS.USER_NAME;

function loadBestScore(): number | null {
  const raw = getItem(BEST_SCORE_KEY);
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 && value <= 100 ? value : null;
}

export default function QuizSection({
  onFocusPhase,
  learnedPhases,
}: {
  onFocusPhase?: (phaseId: string) => void;
  learnedPhases: Set<string>;
}) {
  const { playPop, playCorrect, playWrong, playStreak } = useAudio();

  // Seluruh state kuis dikelola reducer murni; sesi dipulihkan dari
  // localStorage agar refresh halaman tidak menghilangkan progres.
  const [state, dispatch] = useReducer(quizReducer, null, () => {
    let raw: string | null = null;
    try {
      raw = getItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    return restoreQuizSession(raw, quizQuestions) ?? initialQuizState;
  });
  const {
    quizState,
    currentIndex,
    selectedOption,
    selectedOptions,
    selectedPairs,
    answered,
    isRetrying,
    retryResult,
    answers,
    streak,
    mode,
    quizPackage,
    questionOrder,
  } = state;

  const [bestScore, setBestScore] = useState<number | null>(loadBestScore);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [showPrerequisitePrompt, setShowPrerequisitePrompt] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<number[] | null>(null);
  const [viewingSavedSummary, setViewingSavedSummary] = useState(false);
  const [lastCompletedAnswers, setLastCompletedAnswers] = useState<
    typeof state.answers
  >(() => {
    try {
      const raw = localStorage.getItem("sdlc_last_summary_answers");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [questionHistory, setQuestionHistory] = useState(loadQuestionHistory);

  const reviewQuestionIds = useMemo(
    () =>
      getQuestionsNeedingReview(questionHistory).filter((id) =>
        quizQuestions.some((question) => question.id === id),
      ),
    [questionHistory],
  );

  const sessionQuestions = useMemo<QuizQuestion[]>(() => {
    const order =
      questionOrder.length > 0
        ? questionOrder
        : quizQuestions.map((question) => question.id);
    return order
      .map((id) => quizQuestions.find((question) => question.id === id))
      .filter((question): question is QuizQuestion => Boolean(question));
  }, [questionOrder]);

  // userName: persisted in localStorage
  const [userName, setUserName] = useState<string>(() => {
    try {
      return localStorage.getItem("sdlc_user_name") ?? "";
    } catch {
      return "";
    }
  });

  const handleUserNameChange = (val: string) => {
    setUserName(val);
    try {
      setItem(USER_NAME_KEY, val);
    } catch {
      // ignore storage errors
    }
  };

  const isNameValid = userName.trim().length >= 2;

  const currentQuestion = sessionQuestions[currentIndex];
  const displayedOptions = useMemo(
    () =>
      currentQuestion
        ? shuffleQuestionOptions(
            currentQuestion.options,
            state.sessionSeed,
            currentQuestion.id,
          )
        : [],
    [currentQuestion, state.sessionSeed],
  );
  const optionDisplayLabels = useMemo(
    () =>
      displayedOptions.reduce<Record<string, string>>((acc, opt, idx) => {
        acc[opt.id] = getOptionDisplayLabel(idx);
        return acc;
      }, {}),
    [displayedOptions],
  );
  const totalQuestions = sessionQuestions.length;
  const totalPhases = sdlcPhases.length;
  // Hindari division-by-zero jika data kuis kosong (defensif)
  const progress =
    totalQuestions > 0
      ? ((currentIndex + (answered ? 1 : 0)) / totalQuestions) * 100
      : 0;

  // Persist sesi kuis setiap kali state berubah (idle = bersihkan sesi).
  // lastUpdatedAt di-update setiap kali state berubah agar TTL 30 hari
  // dihitung dari aktivitas terbaru.
  useEffect(() => {
    try {
      if (quizState === "idle") {
        removeItem(SESSION_KEY);
      } else {
        setItem(SESSION_KEY, JSON.stringify({ ...state, lastUpdatedAt: Date.now() }));
      }
    } catch {
      // ignore storage errors
    }
  }, [state, quizState]);

  // Simpan skor terbaik saat mencapai layar hasil.
  useEffect(() => {
    if (quizState !== "summary" || answers.length === 0) return;
    if (quizPackage !== "full") return;
    const correct = answers.filter((a) => a.isCorrect).length;
    const score = Math.round((correct / answers.length) * 100);
    const nextBest = bestScore === null ? score : Math.max(bestScore, score);
    if (nextBest !== bestScore) {
      setBestScore(nextBest);
      try {
        setItem(BEST_SCORE_KEY, String(nextBest));
      } catch {
        // ignore storage errors
      }
    }
  }, [quizState, answers, bestScore, quizPackage]);

  useEffect(() => {
    if (quizState === "summary" && answers.length > 0) {
      setLastCompletedAnswers(answers);
      try {
        localStorage.setItem(
          "sdlc_last_summary_answers",
          JSON.stringify(answers),
        );
      } catch {
        // ignore storage errors
      }
    }
  }, [quizState, answers]);

  const beginQuiz = (
    order: number[],
    quizMode: "normal" | "pre-assessment" = "normal",
    pkg: "full" | "express" | "review" = "full",
  ) => {
    setSolutionRevealed(false);
    setShowPrerequisitePrompt(false);
    setViewingSavedSummary(false);
    const seed = Math.floor(Math.random() * 2147483646) + 1;
    dispatch({ type: "START", mode: quizMode, quizPackage: pkg, order, seed });
  };

  const handleStart = () => {
    // Soft prerequisite (REQ-PED-02): jika belum semua fase ditandai paham,
    // tampilkan prompt non-blocking alih-alih langsung memulai kuis.
    if (learnedPhases.size < totalPhases) {
      setPendingOrder(quizQuestions.map((question) => question.id));
      setShowPrerequisitePrompt(true);
      return;
    }
    beginQuiz(quizQuestions.map((question) => question.id), "normal", "full");
  };

  const handleStartExpress = () => {
    beginQuiz([...EXPRESS_QUIZ_QUESTION_IDS], "normal", "express");
  };

  const handleStartPractice = () => {
    if (reviewQuestionIds.length === 0) return;
    beginQuiz(reviewQuestionIds, "normal", "review");
  };

  const handleContinueAsPreAssessment = () => {
    beginQuiz(
      pendingOrder ?? quizQuestions.map((question) => question.id),
      "pre-assessment",
    );
  };

  const handleLearnUnlearnedPhases = () => {
    setShowPrerequisitePrompt(false);
    const firstUnlearned = sdlcPhases.find((phase) => !learnedPhases.has(phase.id));
    if (firstUnlearned) {
      onFocusPhase?.(firstUnlearned.id);
    }
  };

  const handleSelectOption = (optionId: string) => {
    if (answered || !currentQuestion) return;
    if (currentQuestion.type === "sata") {
      dispatch({ type: "TOGGLE_OPTION", optionId });
    } else {
      dispatch({ type: "SELECT", optionId });
    }
    playPop();
  };

  const handlePairChange = (leftId: string, rightId: string) => {
    if (answered) return;
    dispatch({ type: "SET_PAIR", leftId, rightId });
    playPop();
  };

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (answered || !currentQuestion || currentQuestion.type !== "single-choice") {
      return;
    }
    if (
      ![
        "ArrowDown",
        "ArrowRight",
        "ArrowUp",
        "ArrowLeft",
        "Home",
        "End",
      ].includes(event.key)
    ) {
      return;
    }
    event.preventDefault();
    const options = displayedOptions;
    let nextIndex = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = options.length - 1;
    }
    const nextOption = options[nextIndex];
    handleSelectOption(nextOption.id);
    document.getElementById(`quiz-option-${nextOption.id}`)?.focus();
  };

  const hasSelection = currentQuestion
    ? currentQuestion.type === "matching"
      ? (currentQuestion.pairs ?? []).every((pair) => selectedPairs[pair.leftId])
      : currentQuestion.type === "sata"
        ? selectedOptions.length > 0
        : Boolean(selectedOption)
    : false;

  const handleSubmit = () => {
    if (!hasSelection || answered || !currentQuestion) return;
    const isCorrect = evaluateQuizAnswer(currentQuestion, {
      optionIds: selectedOptions,
      pairs: selectedPairs,
    });
    if (isCorrect) {
      playCorrect();
      if (streak + 1 >= 3) playStreak();
    } else {
      playWrong();
    }
    // Riwayat spaced repetition hanya mencatat percobaan pertama.
    if (!isRetrying) {
      setQuestionHistory(recordQuestionAttempt(currentQuestion.id, isCorrect));
    }
    dispatch({
      type: "SUBMIT",
      questionId: currentQuestion.id,
      phaseId: currentQuestion.phase,
      isCorrect,
      selectedOptionIds: selectedOptions,
      selectedPairs,
    });
  };

  const handleNext = () => {
    setSolutionRevealed(false);
    dispatch({ type: "NEXT", totalQuestions });
  };
  const handleRetry = () => {
    setSolutionRevealed(false);
    setViewingSavedSummary(false);
    dispatch({ type: "RETRY" });
  };
  const hasCurrentSummary =
    answers.length > 0 &&
    (questionOrder.length === 0 || answers.length === questionOrder.length);
  const hasLastSummary = hasCurrentSummary || lastCompletedAnswers.length > 0;
  const handleViewSummary = () => {
    if (hasCurrentSummary) {
      setViewingSavedSummary(false);
      dispatch({ type: "VIEW_SUMMARY" });
    } else if (lastCompletedAnswers.length > 0) {
      setViewingSavedSummary(true);
    }
  };
  const handleReattempt = () => {
    setSolutionRevealed(false);
    dispatch({ type: "REATTEMPT" });
  };

  const lastAnswer = answers[answers.length - 1];
  const isCurrentCorrect = Boolean(
    answered &&
      lastAnswer &&
      currentQuestion &&
      lastAnswer.questionId === currentQuestion.id &&
      lastAnswer.isCorrect,
  );
  const canShowSolution =
    isCurrentCorrect || retryResult === true || solutionRevealed;
  const canReattempt =
    answered &&
    !isCurrentCorrect &&
    !isRetrying &&
    retryResult === null &&
    !solutionRevealed;

  return (
    <section id="quiz" className="py-14 sm:py-20 px-4 bg-slate-50">
      <div className="max-w-3xl mx-auto">
        {/* Section header */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-8 sm:mb-12"
        >
          <span className="inline-block text-[10px] font-black tracking-widest uppercase text-brand-dark bg-brand-yellow px-3 py-1 rounded-lg border-2 border-brand-dark mb-3">
            Evaluasi Pemahaman
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
            Kuis Studi Kasus SDLC
          </h2>
          <p className="text-slate-600 max-w-md text-sm mt-2">
            Tersedia{" "}
            <strong>
              {totalQuestions} soal seru berbasis skenario industri
            </strong>{" "}
            dan bukan sekadar hafalan teori. Raih lencana kompetensimu dan unduh
            badge IG Story!
          </p>
        </m.div>

        {/* Quiz container */}
        <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-neo overflow-hidden">
          {/* ── IDLE ── */}
          {quizState === "idle" && !viewingSavedSummary && (
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-5 sm:p-8 md:p-10 text-center"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand-yellow border-2 border-brand-dark flex items-center justify-center mx-auto mb-5 shadow-neo">
                <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-brand-dark" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-2">
                Siap Memulai Kuis?
              </h3>
              <p className="text-slate-600 text-sm mb-5 max-w-sm mx-auto leading-relaxed">
                {totalQuestions} skenario industri dari berbagai fase SDLC.
                Jawab dengan benar dan raih streak combo!
              </p>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xs sm:max-w-sm mx-auto mb-6">
                {[
                  { v: totalQuestions, l: "Soal", c: "text-sky-600" },
                  { v: "🔥", l: "Streak Combo", c: "text-orange-500" },
                  { v: "≥70", l: "Skor Lulus", c: "text-emerald-600" },
                ].map(({ v, l, c }) => (
                  <div
                    key={l}
                    className="bg-slate-50 rounded-xl p-3 border-2 border-slate-200"
                  >
                    <p className={`text-2xl font-black ${c}`}>{v}</p>
                    <p className="text-slate-600 text-[11px] mt-0.5 font-bold">
                      {l}
                    </p>
                  </div>
                ))}
              </div>

              {/* Best score pribadi (muncul setelah pernah menyelesaikan kuis) */}
              {bestScore !== null && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border-2 border-emerald-900 shadow-neo-green mb-6">
                  <Trophy
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-black text-emerald-700">
                    Skor terbaikmu: {bestScore}%
                  </span>
                </div>
              )}
  
              {/* Soft prerequisite / Pre-Assessment prompt (REQ-PED-02) */}
              {showPrerequisitePrompt && (
                <div
                  className="max-w-sm mx-auto mb-6 text-left"
                  role="alert"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <div className="rounded-xl border-2 border-amber-900 bg-amber-50 p-4 shadow-neo-sm">
                    <p className="text-xs font-black text-amber-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Prasyarat Lunak (Soft Prerequisite)
                    </p>
                    <p className="text-sm text-amber-800 leading-relaxed mb-4">
                      Kamu baru menandai <strong>{learnedPhases.size} dari {totalPhases} fase</strong> paham. Ingin tetap lanjut kuis atau pelajari dulu fase yang belum dipahami?
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={handleContinueAsPreAssessment}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-3 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow font-black text-sm hover:shadow-neo-yellow transition-all min-h-[44px]"
                      >
                        Lanjut sebagai Pre-Assessment
                      </button>
                      <button
                        type="button"
                        onClick={handleLearnUnlearnedPhases}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-800 font-black text-sm hover:shadow-neo-sm transition-all min-h-[44px]"
                      >
                        Pelajari Fase Belum Paham
                      </button>
                    </div>
                  </div>
                </div>
              )}
  
              {/* Badge tier info */}
              <div className="text-left bg-brand-yellow/10 rounded-xl border-2 border-brand-dark p-3 sm:p-4 mb-5 sm:mb-7 max-w-sm mx-auto">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-brand-dark flex-shrink-0" />
                  <span className="text-xs font-black text-brand-dark uppercase tracking-wider">
                    Lencana Kompetensi
                  </span>
                </div>
                <ul className="text-xs text-slate-700 space-y-1 font-semibold">
                  <li>
                    • Skor &lt; 60% → <strong>Junior Analyst</strong> (belum
                    lulus)
                  </li>
                  <li>
                    • Skor 60–69% → <strong>System Analyst</strong> (belum
                    lulus)
                  </li>
                  <li>
                    • Skor 70–79% →{" "}
                    <strong>System Analyst · Emerging</strong> (lulus)
                  </li>
                  <li>
                    • Skor 80–85% →{" "}
                    <strong>System Analyst · Proficient</strong> (lulus)
                  </li>
                  <li>
                    • Skor 86–100% →{" "}
                    <strong>Lead Solution Architect · Distinguished</strong>{" "}
                    (lulus)
                  </li>
                </ul>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleStart();
                }}
              >
                {/* ── Name Input ── */}
                <div className="max-w-sm mx-auto mb-5 sm:mb-7 text-left">
                  <label
                    htmlFor="quiz-user-name"
                    className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2"
                  >
                    Masukkan Nama Kamu untuk mendapatkan Badge!
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      <User
                        className="w-4 h-4 text-slate-600"
                        aria-hidden="true"
                      />
                    </span>
                    <input
                      id="quiz-user-name"
                      type="text"
                      value={userName}
                      onChange={(e) => handleUserNameChange(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      maxLength={48}
                      aria-invalid={userName.length > 0 && !isNameValid}
                      aria-describedby="quiz-name-feedback"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-900 font-semibold text-sm
                        placeholder:text-slate-600 placeholder:font-normal
                        focus:border-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900
                        transition-all"
                    />
                  </div>
                  <div
                    id="quiz-name-feedback"
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    <AnimatePresence>
                      {userName.length > 0 && !isNameValid && (
                        <m.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3 h-3" aria-hidden="true" />
                          Nama minimal 2 karakter ya!
                        </m.p>
                      )}
                      {isNameValid && (
                        <m.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="text-xs text-emerald-700 font-semibold mt-1.5 flex items-center gap-1"
                        >
                          <CheckCircle2
                            className="w-3 h-3"
                            aria-hidden="true"
                          />
                          Siap! Badge akan dicetak atas nama{" "}
                          <strong>{userName.trim()}</strong>.
                        </m.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Dua Pilihan Paket Kuis */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto mb-5 text-left">
                  <button
                    type="button"
                    onClick={handleStartExpress}
                    className="group flex flex-col justify-between gap-3 p-4 rounded-xl border-2 border-slate-900 bg-white hover:shadow-neo-sm transition-all min-h-[44px] text-left cursor-pointer"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                          Kuis Cepat • Explorer
                        </span>
                        <span className="whitespace-nowrap flex-shrink-0 text-[10px] font-black px-2 py-0.5 rounded-md border border-slate-900 bg-slate-100 text-slate-800">
                          {EXPRESS_QUIZ_QUESTION_IDS.length} Soal • ~5 mnt
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        1 soal per fase SDLC untuk uji pemahaman ringkas.
                      </p>
                    </div>
                    <span className="text-xs font-black text-slate-900 group-hover:underline underline-offset-2">
                      Mulai Kuis Cepat →
                    </span>
                  </button>

                  <m.button
                    type="submit"
                    whileHover={{ y: -2, boxShadow: "6px 6px 0px #FFC908" }}
                    whileTap={{ y: 1 }}
                    className="group flex flex-col justify-between gap-3 p-4 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow shadow-neo transition-all min-h-[44px] text-left cursor-pointer"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-black uppercase tracking-wider">
                          Tantangan Lengkap
                        </span>
                        <span className="whitespace-nowrap flex-shrink-0 text-[10px] font-black px-2 py-0.5 rounded-md bg-brand-yellow text-brand-dark">
                          {quizQuestions.length} Soal • ~15 mnt
                        </span>
                      </div>
                      <p className="text-xs text-amber-100 leading-relaxed">
                        Membuka analisis penuh Skill Wheel 5 Kompetensi &amp; rekor Lencana Utama.
                      </p>
                    </div>
                    <span className="text-xs font-black text-brand-yellow group-hover:underline underline-offset-2">
                      Mulai Tantangan Lengkap →
                    </span>
                  </m.button>
                </div>

                {/* Action buttons tambahan */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 max-w-2xl mx-auto">
                  {reviewQuestionIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleStartPractice}
                      className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 font-black text-sm rounded-xl border-2 transition-all min-h-[44px] bg-white text-slate-800 border-slate-900 hover:shadow-neo-sm cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Latih Soal Perlu Diulang ({reviewQuestionIds.length})
                    </button>
                  )}

                  {hasLastSummary && (
                    <button
                      type="button"
                      onClick={handleViewSummary}
                      className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 font-black text-sm rounded-xl border-2 border-emerald-900 bg-emerald-50 text-emerald-800 hover:shadow-neo-green transition-all min-h-[44px] cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" aria-hidden="true" />
                      Lihat Hasil Terakhir
                    </button>
                  )}
                </div>
              </form>
            </m.div>
          )}

          {/* ── ACTIVE ── */}
          {quizState === "active" && currentQuestion && (
            <div>
              {/* Top bar */}
              <div className="bg-slate-50 border-b-2 border-slate-200 px-5 py-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "RETRY" })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:border-slate-900 hover:text-slate-900 transition-colors min-h-[32px]"
                      title="Kembali ke halaman depan kuis (progres tersimpan)"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kembali</span>
                    </button>
                    <span className="text-xs font-black text-slate-800 font-mono">
                      {currentIndex + 1}
                      <span className="text-slate-600">/{totalQuestions}</span>
                    </span>
                    <AnimatePresence>
                      {streak >= 2 && <StreakBanner streak={streak} />}
                    </AnimatePresence>
                  </div>
                  <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-brand-dark text-brand-yellow border-2 border-brand-dark">
                    {getQuizPhaseLabel(currentQuestion.phase)}
                  </span>
                </div>
                <div
                  className="w-full bg-slate-200 rounded-full h-2 overflow-hidden border border-slate-300"
                  role="progressbar"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progres kuis"
                >
                  <m.div
                    className="h-full bg-brand-yellow rounded-full"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>

              {/* Question content */}
              <AnimatePresence mode="wait">
                <m.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="p-5"
                >
                  <div className="bg-brand-dark rounded-xl p-4 mb-4 border-2 border-brand-dark">
                    <span className="text-[10px] font-black text-brand-yellow uppercase tracking-widest font-mono block mb-2">
                      📋 Skenario
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed italic">
                      {currentQuestion.scenario}
                    </p>
                  </div>

                  <p
                    id={`quiz-question-${currentQuestion.id}`}
                    className="font-black text-slate-900 text-base mb-4 leading-snug"
                  >
                    {currentQuestion.question}
                  </p>

                  {currentQuestion.type === "matching" ? (
                    <div className="space-y-3 mb-4">
                      {(currentQuestion.pairs ?? []).map((pair) => {
                        const rightChoices = shuffleMatchingRightOptions(
                          currentQuestion.pairs ?? [],
                          state.sessionSeed,
                          currentQuestion.id,
                        );
                        const selectedRight = selectedPairs[pair.leftId] ?? "";
                        const correctRight =
                          currentQuestion.correctPairs?.[pair.leftId];
                        const correctText =
                          rightChoices.find((item) => item.rightId === correctRight)?.rightText ??
                          "-";
                        return (
                          <div key={pair.leftId}>
                            <label
                              htmlFor={`quiz-match-${currentQuestion.id}-${pair.leftId}`}
                              className="block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5"
                            >
                              {pair.leftText}
                            </label>
                            <select
                              id={`quiz-match-${currentQuestion.id}-${pair.leftId}`}
                              value={selectedRight}
                              disabled={answered}
                              onChange={(event) =>
                                handlePairChange(pair.leftId, event.target.value)
                              }
                              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border-2 border-slate-900 bg-white text-sm font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:bg-slate-50"
                            >
                              <option value="">Pilih pasangan…</option>
                              {rightChoices.map(({ rightId, rightText }) => (
                                <option key={rightId} value={rightId}>
                                  {rightText}
                                </option>
                              ))}
                            </select>
                            {answered && canShowSolution && (
                              <p
                                className={`mt-1 text-xs font-semibold ${
                                  selectedRight === correctRight
                                    ? "text-emerald-700"
                                    : "text-rose-700"
                                }`}
                              >
                                Kunci: {correctText}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="space-y-2.5 mb-4"
                      role={currentQuestion.type === "sata" ? "group" : "radiogroup"}
                      aria-labelledby={`quiz-question-${currentQuestion.id}`}
                    >
                      {displayedOptions.map((opt, index) => {
                        const isSata = currentQuestion.type === "sata";
                        const selected = isSata
                          ? selectedOptions.includes(opt.id)
                          : selectedOption === opt.id;
                        const optionTabIndex = isSata
                          ? undefined
                          : answered
                            ? -1
                            : selectedOption
                              ? selectedOption === opt.id
                                ? 0
                                : -1
                              : index === 0
                                ? 0
                                : -1;
                        return (
                          <OptionButton
                            key={opt.id}
                            id={`quiz-option-${opt.id}`}
                            optionId={opt.id}
                            displayLabel={optionDisplayLabels[opt.id]}
                            text={opt.text}
                            inputType={isSata ? "checkbox" : "radio"}
                            selected={selected}
                            answered={answered}
                            isCorrect={
                              isSata
                                ? getCorrectOptionIds(currentQuestion).includes(opt.id)
                                : opt.id === currentQuestion.correctOptionId
                            }
                            revealCorrect={canShowSolution}
                            tabIndex={optionTabIndex}
                            onKeyDown={
                              isSata
                                ? undefined
                                : (event) => handleOptionKeyDown(event, index)
                            }
                            onClick={() => handleSelectOption(opt.id)}
                          />
                        );
                      })}
                    </div>
                  )}

                  {answered && currentQuestion && (
                    <FeedbackCard
                      question={currentQuestion}
                      selectedOptionId={selectedOption ?? ""}
                      selectedOptionIds={selectedOptions}
                      selectedPairs={selectedPairs}
                      isCorrect={isCurrentCorrect}
                      phaseId={currentQuestion.phase}
                      hint={currentQuestion.hint}
                      showSolution={canShowSolution}
                      onRevealSolution={() => setSolutionRevealed(true)}
                      onReattempt={handleReattempt}
                      canReattempt={canReattempt}
                      retryResult={retryResult}
                      onFocusPhase={onFocusPhase}
                      displayLabels={optionDisplayLabels}
                    />
                  )}

                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    {!answered ? (
                      <m.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ y: 1 }}
                        onClick={handleSubmit}
                        disabled={!hasSelection}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm border-2 transition-all min-h-[44px]
                          ${
                            hasSelection
                              ? "bg-brand-dark text-brand-yellow border-brand-dark hover:shadow-neo-yellow cursor-pointer"
                              : "bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed"
                          }`}
                      >
                        {currentQuestion.type === "single-choice"
                          ? "Konfirmasi Jawaban"
                          : "Periksa Jawaban"}
                        <CheckCircle2 className="w-4 h-4" />
                      </m.button>
                    ) : (
                      <>
                        <m.button
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ y: -1 }}
                          whileTap={{ y: 1 }}
                          onClick={handleNext}
                          className="flex items-center gap-2 px-6 py-3 bg-brand-yellow text-brand-dark border-2 border-brand-dark rounded-xl font-black text-sm hover:shadow-neo transition-all min-h-[44px]"
                        >
                          {currentIndex < totalQuestions - 1 ? (
                            <>
                              Soal Berikutnya{" "}
                              <ChevronRight className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              Lihat Hasil <Trophy className="w-4 h-4" />
                            </>
                          )}
                        </m.button>
                      </>
                    )}
                  </div>
                </m.div>
              </AnimatePresence>
            </div>
          )}

          {/* ── SUMMARY ── */}
          {(quizState === "summary" || viewingSavedSummary) && (
            <div className="p-8">
              <SummaryScreen
                answers={
                  quizState === "summary" ? answers : lastCompletedAnswers
                }
                userName={userName.trim() || "Pembelajar SDLC"}
                rawUserName={userName}
                onUserNameChange={handleUserNameChange}
                onRetry={handleRetry}
                onFocusPhase={onFocusPhase}
                mode={mode}
                quizPackage={quizState === "summary" ? quizPackage : "full"}
                onStartFull={handleStart}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
