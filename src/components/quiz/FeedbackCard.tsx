import { m } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Lightbulb,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { getCorrectOptionIds, type QuizQuestion } from "../../data/quizData";

interface FeedbackCardProps {
  question: QuizQuestion;
  selectedOptionId: string;
  selectedOptionIds?: string[];
  selectedPairs?: Record<string, string>;
  isCorrect: boolean;
  phaseId?: string;
  hint?: string;
  showSolution?: boolean;
  onRevealSolution?: () => void;
  /** Membuka kesempatan mencoba ulang satu kali (REQ-QZ-01). */
  onReattempt?: () => void;
  canReattempt?: boolean;
  /** Hasil percobaan kedua; tidak mempengaruhi skor akhir. */
  retryResult?: boolean | null;
  onFocusPhase?: (phaseId: string) => void;
  /** Pemetaan option.id -> huruf tampilan sesi saat ini (A, B, C, ...). */
  displayLabels?: Record<string, string>;
}

export function FeedbackCard({
  question,
  selectedOptionId,
  selectedOptionIds,
  selectedPairs,
  isCorrect,
  phaseId,
  hint,
  showSolution = true,
  onRevealSolution,
  onReattempt,
  canReattempt = false,
  retryResult = null,
  onFocusPhase,
  displayLabels,
}: FeedbackCardProps) {
  const getDisplayLetter = (id: string) =>
    (displayLabels?.[id] ?? id).toUpperCase();
  const hintText = hint ?? question.hint;
  const focusPhaseId = phaseId ?? question.phase;
  const displaySolution = isCorrect || showSolution;
  const correctIds = getCorrectOptionIds(question);
  const selectedIds =
    selectedOptionIds && selectedOptionIds.length > 0
      ? selectedOptionIds
      : selectedOptionId
        ? [selectedOptionId]
        : [];
  const retrySucceeded = retryResult === true;
  const headerCorrect = isCorrect || retrySucceeded;

  const wrongExplanationEntries = Object.entries(question.wrongExplanations).filter(
    ([key]) => !correctIds.includes(key),
  );

  const missedCorrectIds =
    question.type === "sata" && !isCorrect
      ? correctIds.filter((id) => !selectedIds.includes(id))
      : [];

  const sataSelectedCorrectCount =
    question.type === "sata"
      ? selectedIds.filter((id) => correctIds.includes(id)).length
      : 0;

  const matchingTotalPairs = question.pairs?.length ?? 0;
  const matchingCorrectCount =
    question.type === "matching" && question.correctPairs && selectedPairs
      ? Object.entries(question.correctPairs).filter(
          ([leftId, rightId]) => selectedPairs[leftId] === rightId,
        ).length
      : 0;

  const optionLabel = (id: string) =>
    question.options.find((option) => option.id === id)?.text ?? id;

  const leftLabel = (id: string) =>
    question.pairs?.find((pair) => pair.leftId === id)?.leftText ?? id;

  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      role="status"
      aria-live="polite"
      className={`mt-4 rounded-xl border-2 p-4 ${
        isCorrect ? "bg-emerald-50 border-emerald-900" : "bg-rose-50 border-rose-900"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        {headerCorrect ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
        ) : (
          <XCircle className="w-4 h-4 text-rose-700" aria-hidden="true" />
        )}
        <span
          className={`font-black text-sm ${headerCorrect ? "text-emerald-700" : "text-rose-700"}`}
        >
          {isCorrect
            ? "Jawaban Benar! ✓"
            : retrySucceeded
              ? "Benar pada Percobaan Kedua! ✓"
              : "Jawaban Kurang Tepat"}
        </span>
      </div>

      {retrySucceeded && !isCorrect && (
        <p className="mb-3 text-xs font-semibold text-emerald-700">
          Skor akhir tetap dihitung dari percobaan pertama, tetapi pemahamanmu
          sudah meningkat.
        </p>
      )}

      {!isCorrect && question.type === "sata" && (
        <p className="mb-3 text-xs font-bold text-slate-700 bg-white/80 rounded-lg px-2.5 py-1.5 border border-rose-200 inline-block">
          Ketepatan pilihan: {sataSelectedCorrectCount} dari {correctIds.length} opsi benar terpilih
        </p>
      )}

      {!isCorrect && question.type === "matching" && matchingTotalPairs > 0 && (
        <p className="mb-3 text-xs font-bold text-slate-700 bg-white/80 rounded-lg px-2.5 py-1.5 border border-rose-200 inline-block">
          Ketepatan pasangan: {matchingCorrectCount} dari {matchingTotalPairs} pasangan sesuai
        </p>
      )}

      {!isCorrect && hintText && !displaySolution && (
        <div className="mb-3 p-3 bg-amber-50 rounded-xl border-2 border-amber-300">
          <p className="text-xs font-black text-amber-700 mb-1 uppercase tracking-wider flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" /> Petunjuk
          </p>
          <p className="text-sm text-slate-700">{hintText}</p>
        </div>
      )}

      {!isCorrect && retryResult === false && !displaySolution && (
        <p className="mb-3 text-sm text-rose-700 font-semibold">
          Percobaan kedua masih kurang tepat. Lihat kunci dan pembahasan untuk
          memahami alasannya.
        </p>
      )}

      {!displaySolution ? (
        <div className="flex flex-wrap gap-2">
          {canReattempt && onReattempt && (
            <button
              type="button"
              onClick={onReattempt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-brand-dark bg-brand-yellow text-brand-dark text-xs font-black hover:shadow-neo-sm transition-all min-h-[44px]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Coba Jawab Lagi
            </button>
          )}
          {onRevealSolution && (
            <button
              type="button"
              onClick={onRevealSolution}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-slate-900 bg-white text-slate-800 text-xs font-black hover:shadow-neo-sm transition-all min-h-[44px]"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              Lihat kunci &amp; pembahasan
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            className={
              !isCorrect ? "p-3 bg-white rounded-xl border-2 border-emerald-200" : ""
            }
          >
            {!isCorrect && (
              <p className="text-xs font-black text-emerald-700 mb-1 uppercase tracking-wider">
                Pembahasan jawaban benar (
                {question.type === "matching"
                  ? "pasangan"
                  : correctIds.map(getDisplayLetter).join(", ")}
                ):
              </p>
            )}
            <p className="text-sm text-slate-700 leading-relaxed">
              {question.explanation}
            </p>
          </div>

          {!isCorrect && missedCorrectIds.length > 0 && (
            <div className="mt-3 rounded-xl border-2 border-amber-300 bg-amber-50 p-3 space-y-2">
              <p className="text-xs font-black text-amber-800 uppercase tracking-wider">
                Opsi benar yang terlewat:
              </p>
              {missedCorrectIds.map((id) => (
                <div
                  key={id}
                  className="rounded-lg border border-amber-200 bg-white p-2.5"
                >
                  <p className="text-[11px] font-black text-slate-800 uppercase tracking-wide mb-0.5">
                    {`${getDisplayLetter(id)}. ${optionLabel(id)}`}
                  </p>
                  {question.correctOptionRationales?.[id] && (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {question.correctOptionRationales[id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {!isCorrect && wrongExplanationEntries.length > 0 && (
            <details className="mt-3 group rounded-xl border-2 border-slate-200 bg-white overflow-hidden">
              <summary className="cursor-pointer list-none px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50 flex items-center justify-between gap-2 min-h-[44px]">
                <span>Mengapa pilihan lain juga keliru?</span>
                <ChevronDown
                  className="w-4 h-4 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-3 pb-3 space-y-2">
                {wrongExplanationEntries.map(([key, explanation]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-wide mb-0.5">
                      {question.type === "matching"
                        ? leftLabel(key)
                        : `${getDisplayLetter(key)}. ${optionLabel(key)}`}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {explanation}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          )}

          {question.type === "matching" && selectedIds.length === 0 && (
            <p className="sr-only">
              Jawaban matching diperiksa berdasarkan pasangan yang dipilih.
            </p>
          )}
        </>
      )}

      {onFocusPhase && focusPhaseId && (
        <button
          type="button"
          onClick={() => onFocusPhase(focusPhaseId)}
          className="mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 underline underline-offset-2 transition-colors"
        >
          {focusPhaseId === "Model Selection"
            ? "Lihat komparasi model"
            : focusPhaseId === "Roles & Collaboration"
              ? "Lihat Peran & Tim di Roadmap"
              : "Lihat materi fase ini"}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </m.div>
  );
}
