import { m } from "framer-motion";
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { quizQuestions, getQuizPhaseLabel } from "../../data/quizData";
import { OptionButton } from "./OptionButton";
import { FeedbackCard } from "./FeedbackCard";
import type { AnswerRecord } from "../../utils/scoreBadge";

interface ReviewScreenProps {
  answers: AnswerRecord[];
  onBackToSummary: () => void;
  onRetry: () => void;
  onFocusPhase?: (phaseId: string) => void;
}

function ReviewActions({
  onBackToSummary,
  onRetry,
}: {
  onBackToSummary: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onBackToSummary}
        className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-brand-dark bg-brand-yellow border-2 border-brand-dark px-3 py-1.5 rounded-lg shadow-neo-sm hover:shadow-neo transition-all"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Kembali ke Ringkasan
      </button>
      <button
        type="button"
        onClick={onRetry}
        className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 bg-white border-2 border-slate-200 hover:border-slate-900 px-3 py-1.5 rounded-lg transition-all"
      >
        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        Coba Lagi
      </button>
    </div>
  );
}

export function ReviewScreen({
  answers,
  onBackToSummary,
  onRetry,
  onFocusPhase,
}: ReviewScreenProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-black text-lg text-slate-900">Review Pembahasan</h3>
        <ReviewActions onBackToSummary={onBackToSummary} onRetry={onRetry} />
      </div>
      {answers.map((record, i) => {
        const q = quizQuestions.find((item) => item.id === record.questionId);
        // Jika data soal tidak ditemukan (mis. data berubah), lewati rekaman tersebut
        if (!q) return null;
        return (
          <m.div
            key={record.questionId}
            id={`review-soal-${q.id}`}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            className="rounded-2xl border-2 border-slate-200 overflow-hidden scroll-mt-24"
          >
            <div
              className={`px-5 py-3 flex items-center gap-3 border-b border-slate-100 ${
                record.isCorrect ? "bg-emerald-50" : "bg-rose-50"
              }`}
            >
              {record.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-700 flex-shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-black text-slate-700 uppercase tracking-wide">
                Soal {q.id} · Fase {getQuizPhaseLabel(q.phase)}
              </span>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-600 italic mb-2 leading-relaxed">{q.scenario}</p>
              <p className="font-black text-sm text-slate-900 mb-4">{q.question}</p>
              <div className="space-y-2 mb-4">
                {q.options.map((opt) => (
                  <OptionButton
                    key={opt.id}
                    optionId={opt.id}
                    text={opt.text}
                    selected={record.selectedOptionId === opt.id}
                    answered
                    readOnly
                    isCorrect={opt.id === q.correctOptionId}
                  />
                ))}
              </div>
              <FeedbackCard
                question={q}
                selectedOptionId={record.selectedOptionId}
                isCorrect={record.isCorrect}
                phaseId={q.phase}
                hint={q.hint}
                onFocusPhase={onFocusPhase}
              />
            </div>
          </m.div>
        );
      })}

      <div className="pt-2 border-t-2 border-slate-100 flex justify-end">
        <ReviewActions onBackToSummary={onBackToSummary} onRetry={onRetry} />
      </div>
    </div>
  );
}
