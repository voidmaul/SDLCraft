import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { getAllGlossaryEntries } from "../utils/glossaryMatcher";
import { glossaryByPhase, type GlossaryEntry } from "../data/glossary";
import type { SdlcPhaseId } from "../data/sdlcData";
import {
  ensureDeckForTerms,
  getDueSrsCards,
  getOrderedSrsCards,
  getSrsStats,
  normalizeSrsTerm,
  rateGlossaryCard,
  type SrsDeck,
  type SrsRating,
} from "../utils/glossarySrs";

type LabTab = "challenge" | "flashcards";
type ChallengeMode = "term-to-def" | "def-to-term";

interface ChallengeQuestion {
  id: string;
  mode: ChallengeMode;
  term: string;
  prompt: string;
  correctAnswer: string;
  options: string[];
}

const CHALLENGE_COUNT = 15;
const OPTION_COUNT = 4;

interface PhaseGlossaryEntry extends GlossaryEntry {
  phase: SdlcPhaseId;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Daftar istilah beserta fase asalnya. Fase dipakai untuk memilih pengecoh
 * dari domain yang sama agar opsi jawaban lebih sulit dibedakan.
 */
function getPhaseCandidates(): PhaseGlossaryEntry[] {
  const seen = new Set<string>();
  const result: PhaseGlossaryEntry[] = [];

  for (const [phase, entries] of Object.entries(glossaryByPhase) as [
    SdlcPhaseId,
    GlossaryEntry[],
  ][]) {
    for (const entry of entries) {
      const key = entry.term.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push({ ...entry, phase });
    }
  }

  return result;
}

/**
 * Bangun 3 pengecoh. Prioritas utama adalah istilah dari fase yang sama
 * supaya definisi/istilahnya berada di ranah yang mirip dan tidak mudah
 * ditebak. Jika belum cukup, lengkapi dari fase lain secara acak.
 */
function buildDistractors(
  entry: PhaseGlossaryEntry,
  mode: ChallengeMode,
  candidates: PhaseGlossaryEntry[],
): string[] {
  const correctAnswer =
    mode === "term-to-def" ? entry.definition : entry.term;
  const seen = new Set<string>([correctAnswer]);
  const valueOf = (candidate: PhaseGlossaryEntry) =>
    mode === "term-to-def" ? candidate.definition : candidate.term;

  const samePhase = candidates.filter(
    (candidate) =>
      candidate.phase === entry.phase && candidate.term !== entry.term,
  );
  const otherPhases = candidates.filter(
    (candidate) =>
      candidate.phase !== entry.phase && candidate.term !== entry.term,
  );

  const ordered = [...shuffle(samePhase), ...shuffle(otherPhases)];
  const distractors: string[] = [];

  for (const candidate of ordered) {
    const value = valueOf(candidate);
    if (seen.has(value)) continue;
    seen.add(value);
    distractors.push(value);
    if (distractors.length === OPTION_COUNT - 1) break;
  }

  return distractors;
}

function buildChallengeQuestions(): ChallengeQuestion[] {
  const candidates = getPhaseCandidates();
  const selected = shuffle(candidates).slice(0, CHALLENGE_COUNT);

  return selected.map((entry, index) => {
    const mode: ChallengeMode = index % 2 === 0 ? "term-to-def" : "def-to-term";
    const correctAnswer =
      mode === "term-to-def" ? entry.definition : entry.term;
    const distractors = buildDistractors(entry, mode, candidates);

    return {
      id: `${mode}-${entry.term}`,
      mode,
      term: entry.term,
      prompt:
        mode === "term-to-def"
          ? `Apa definisi dari istilah “${entry.term}”?`
          : `Istilah apa yang didefinisikan sebagai: “${entry.definition}”`,
      correctAnswer,
      options: shuffle([correctAnswer, ...distractors]),
    };
  });
}

interface GlossaryLabProps {
  onClose: () => void;
}

/**
 * Glossary Lab (REQ-GLS-01): mini-game tebak istilah/definisi dan flashcard
 * spaced repetition yang jadwalnya tersimpan di `sdlc_glossary_srs`.
 */
export default function GlossaryLab({ onClose }: GlossaryLabProps) {
  const [activeTab, setActiveTab] = useState<LabTab>("challenge");
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // ── Modal: Escape, scroll lock, dan fokus awal ─────────────────────────
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // ── Challenge state ────────────────────────────────────────────────────
  const [questions, setQuestions] = useState<ChallengeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [challengeFinished, setChallengeFinished] = useState(false);

  const startChallenge = () => {
    setQuestions(buildChallengeQuestions());
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setChallengeFinished(false);
  };

  const currentQuestion = questions[currentIndex];

  const answerQuestion = (option: string) => {
    if (!currentQuestion || selectedAnswer !== null) return;
    setSelectedAnswer(option);
    if (option === currentQuestion.correctAnswer) {
      setScore((value) => value + 1);
    }
  };

  const goToNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setChallengeFinished(true);
      return;
    }
    setCurrentIndex((value) => value + 1);
    setSelectedAnswer(null);
  };

  // ── Flashcards state ───────────────────────────────────────────────────
  const [deck, setDeck] = useState<SrsDeck>({});
  const [flipped, setFlipped] = useState(false);
  const [deckReady, setDeckReady] = useState(false);

  const definitions = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of getAllGlossaryEntries()) {
      map.set(normalizeSrsTerm(entry.term), entry.definition);
    }
    return map;
  }, []);

  useEffect(() => {
    const entries = getAllGlossaryEntries();
    setDeck(ensureDeckForTerms(entries.map((entry) => entry.term)));
    setDeckReady(true);
  }, []);

  const now = Date.now();
  const dueCount = getDueSrsCards(deck, now).length;
  const stats = getSrsStats(deck, now);
  const currentCard = getOrderedSrsCards(deck)[0];
  const currentDefinition = currentCard
    ? definitions.get(normalizeSrsTerm(currentCard.term)) ?? ""
    : "";

  const rateCard = (rating: SrsRating) => {
    if (!currentCard) return;
    setDeck(rateGlossaryCard(currentCard.term, rating, Date.now()));
    setFlipped(false);
  };

  const challengeProgress =
    questions.length > 0
      ? Math.round(((currentIndex + (selectedAnswer ? 1 : 0)) / questions.length) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="glossary-lab-title"
        className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border-2 border-slate-900 bg-white shadow-neo sm:max-w-2xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-900 bg-brand-yellow/25 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-900 bg-brand-yellow shadow-neo-sm">
              <Sparkles className="h-4 w-4 text-slate-900" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="glossary-lab-title"
                className="text-sm font-black text-slate-900 sm:text-base"
              >
                Glossary Lab
              </h2>
              <p className="text-[11px] font-mono text-slate-600">
                Latih istilah SDLC & jadwalkan ulang dengan spaced repetition
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup Glossary Lab"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-slate-700 transition-colors hover:bg-brand-yellow hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div
          className="flex border-b-2 border-slate-200 bg-slate-50"
          role="tablist"
          aria-label="Mode Glossary Lab"
        >
          <button
            type="button"
            role="tab"
            id="glossary-tab-challenge"
            aria-controls="glossary-panel-challenge"
            aria-selected={activeTab === "challenge"}
            onClick={() => setActiveTab("challenge")}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-black transition-colors ${
              activeTab === "challenge"
                ? "border-brand-dark bg-white text-slate-900"
                : "border-transparent text-slate-600 hover:bg-white/60"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Glossary Challenge
          </button>
          <button
            type="button"
            role="tab"
            id="glossary-tab-flashcards"
            aria-controls="glossary-panel-flashcards"
            aria-selected={activeTab === "flashcards"}
            onClick={() => setActiveTab("flashcards")}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-black transition-colors ${
              activeTab === "flashcards"
                ? "border-brand-dark bg-white text-slate-900"
                : "border-transparent text-slate-600 hover:bg-white/60"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Flashcards
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5">
          {activeTab === "challenge" && (
            <div
              role="tabpanel"
              id="glossary-panel-challenge"
              aria-labelledby="glossary-tab-challenge"
            >
              {questions.length === 0 && (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-slate-900 bg-brand-yellow shadow-neo-sm">
                    <Trophy className="h-7 w-7 text-slate-900" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      15 Pertanyaan Acak dari Seluruh Fase
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-600">
                      Tebak definisi istilah atau sebaliknya dari 7 fase SDLC.
                      Setiap jawaban langsung mendapat umpan balik dan skor
                      akhir.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startChallenge}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-brand-yellow px-5 py-3 text-sm font-black text-slate-900 shadow-neo-sm transition-all hover:shadow-neo"
                  >
                    Mulai Challenge
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {questions.length > 0 && !challengeFinished && currentQuestion && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                      Soal {currentIndex + 1} / {questions.length}
                    </span>
                    <span className="rounded-md border-2 border-slate-900 bg-brand-yellow/30 px-2 py-0.5 text-[11px] font-black text-slate-900">
                      Skor {score}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-200"
                    role="progressbar"
                    aria-valuenow={challengeProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Progres Glossary Challenge"
                  >
                    <div
                      className="h-full rounded-full bg-brand-yellow transition-all"
                      style={{ width: `${challengeProgress}%` }}
                    />
                  </div>

                  <p className="rounded-xl border-2 border-slate-200 bg-slate-50 p-4 text-sm font-semibold leading-relaxed text-slate-900">
                    {currentQuestion.prompt}
                  </p>

                  <div className="space-y-2">
                    {currentQuestion.options.map((option, index) => {
                      const isCorrect = option === currentQuestion.correctAnswer;
                      const isChosen = option === selectedAnswer;
                      const answered = selectedAnswer !== null;
                      const stateClass = !answered
                        ? "border-slate-200 bg-white hover:border-slate-900 hover:bg-slate-50"
                        : isCorrect
                          ? "border-emerald-900 bg-emerald-50 text-emerald-900"
                          : isChosen
                            ? "border-rose-900 bg-rose-50 text-rose-900"
                            : "border-slate-200 bg-white text-slate-500";
                      return (
                        <button
                          key={`${currentQuestion.id}-${index}`}
                          type="button"
                          onClick={() => answerQuestion(option)}
                          disabled={answered}
                          aria-pressed={isChosen}
                          className={`flex min-h-[44px] w-full items-start gap-2 rounded-xl border-2 px-3.5 py-3 text-left text-sm font-medium transition-colors disabled:cursor-default ${stateClass}`}
                        >
                          <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 border-current text-[10px] font-black">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span className="leading-relaxed">{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex flex-col gap-3 rounded-xl border-2 border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        {selectedAnswer === currentQuestion.correctAnswer ? (
                          <>
                            <CheckCircle2
                              className="h-4 w-4 text-emerald-700"
                              aria-hidden="true"
                            />
                            Tepat! Jawaban benar.
                          </>
                        ) : (
                          <>
                            <RotateCcw
                              className="h-4 w-4 text-rose-700"
                              aria-hidden="true"
                            />
                            Belum tepat. Jawaban benar:{" "}
                            <span className="font-black">
                              {currentQuestion.correctAnswer}
                            </span>
                          </>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={goToNextQuestion}
                        className="inline-flex min-h-[44px] flex-shrink-0 items-center justify-center gap-1 rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-xs font-black text-slate-900 transition-colors hover:bg-brand-yellow"
                      >
                        {currentIndex + 1 >= questions.length
                          ? "Lihat hasil"
                          : "Soal berikutnya"}
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {challengeFinished && (
                <div className="space-y-4 text-center" role="status" aria-live="polite">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-slate-900 bg-brand-yellow shadow-neo-sm">
                    <Trophy className="h-7 w-7 text-slate-900" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      Skor Akhir: {score} / {questions.length}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {score === questions.length
                        ? "Sempurna! Semua istilah terjawab benar."
                        : score >= Math.ceil(questions.length * 0.6)
                          ? "Bagus! Ulangi untuk mengunci pemahaman istilah."
                          : "Terus latih lewat Flashcards agar istilah makin melekat."}
                    </p>
                  </div>
                  <div className="flex flex-col justify-center gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={startChallenge}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-brand-yellow px-5 py-3 text-sm font-black text-slate-900 transition-all hover:shadow-neo-sm"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Main Lagi
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("flashcards")}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-sm font-black text-slate-900 transition-all hover:bg-slate-50"
                    >
                      <Layers className="h-4 w-4" aria-hidden="true" />
                      Buka Flashcards
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "flashcards" && (
            <div
              role="tabpanel"
              id="glossary-panel-flashcards"
              aria-labelledby="glossary-tab-flashcards"
              className="space-y-4"
            >
              <div className="grid grid-cols-3 gap-2 text-center">
                <div
                  className="rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5"
                  role="group"
                  aria-label={`Jatuh tempo: ${dueCount} kartu siap diulang sekarang`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Jatuh Tempo
                  </p>
                  <p className="text-lg font-black text-slate-900">{dueCount}</p>
                  <p className="mt-0.5 text-[9px] font-medium leading-tight text-slate-600">
                    Siap diulang sekarang
                  </p>
                </div>
                <div
                  className="rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5"
                  role="group"
                  aria-label={`Dikuasai: ${stats.mastered} kartu sudah hafal`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Dikuasai
                  </p>
                  <p className="text-lg font-black text-slate-900">
                    {stats.mastered}
                  </p>
                  <p className="mt-0.5 text-[9px] font-medium leading-tight text-slate-600">
                    Hafal 2× berturut-turut
                  </p>
                </div>
                <div
                  className="rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5"
                  role="group"
                  aria-label={`Total kartu: ${stats.total} istilah dalam deck`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Total Kartu
                  </p>
                  <p className="text-lg font-black text-slate-900">{stats.total}</p>
                  <p className="mt-0.5 text-[9px] font-medium leading-tight text-slate-600">
                    Semua istilah glosarium
                  </p>
                </div>
              </div>

              <p className="text-center text-[11px] leading-relaxed text-slate-600">
                <span className="font-bold text-slate-800">Jatuh Tempo</span> =
                kartu yang perlu diulang hari ini,{" "}
                <span className="font-bold text-slate-800">Dikuasai</span> =
                kartu yang sudah hafal,{" "}
                <span className="font-bold text-slate-800">Total Kartu</span> =
                seluruh istilah di deck.
              </p>

              {!deckReady && (
                <p className="text-center text-sm text-slate-600">
                  Menyiapkan kartu...
                </p>
              )}

              {deckReady && !currentCard && (
                <p className="rounded-xl border-2 border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
                  Belum ada kartu untuk ditampilkan.
                </p>
              )}

              {deckReady && currentCard && (
                <>
                  <button
                    type="button"
                    onClick={() => setFlipped((value) => !value)}
                    aria-pressed={flipped}
                    aria-label={`Kartu ${currentCard.term}. ${
                      flipped ? "Tampilkan istilah" : "Tampilkan definisi"
                    }`}
                    className="flex min-h-[190px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-slate-900 bg-white p-5 text-center shadow-neo-sm transition-all hover:shadow-neo"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                      {flipped ? "Definisi" : "Istilah"}
                    </span>
                    <span className="text-xl font-black leading-snug text-slate-900">
                      {flipped ? currentDefinition : currentCard.term}
                    </span>
                    <span className="mt-1 text-[11px] font-mono text-slate-500">
                      Klik kartu untuk {flipped ? "kembali" : "membalik"}
                    </span>
                  </button>

                  <p className="text-center text-[11px] font-medium text-slate-500">
                    {currentCard.dueAt <= now
                      ? "Kartu ini sudah jatuh tempo dan siap diulang."
                      : `Belum jatuh tempo — dijadwalkan berikutnya: ${new Date(
                          currentCard.dueAt,
                        ).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}`}
                  </p>

                  <div className="grid gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => rateCard("again")}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-rose-900 bg-rose-50 px-3 py-2.5 text-xs font-black text-rose-900 transition-colors hover:bg-rose-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Ulangi
                    </button>
                    <button
                      type="button"
                      onClick={() => rateCard("hard")}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-amber-900 bg-amber-50 px-3 py-2.5 text-xs font-black text-amber-900 transition-colors hover:bg-amber-100"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Ragu
                    </button>
                    <button
                      type="button"
                      onClick={() => rateCard("good")}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-emerald-900 bg-emerald-50 px-3 py-2.5 text-xs font-black text-emerald-900 transition-colors hover:bg-emerald-100"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Sudah Hafal
                    </button>
                  </div>
                  <p className="text-center text-[11px] text-slate-500">
                    Jadwal tersimpan otomatis di perangkat ini.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
