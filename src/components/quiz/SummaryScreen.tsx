import { useState, useEffect, useMemo, useRef } from "react";
import { m } from "framer-motion";
import {
  Trophy,
  RefreshCw,
  Medal,
  Download,
  Loader2,
  Calendar,
  ChevronRight,
  AlertCircle,
  X,
  Lightbulb,
  Target,
  CheckCircle2,
  Save,
} from "lucide-react";
import { generateStoryBadge } from "../../utils/canvasBadge";
import { getScoreBadge, isPassingScore, PASS_SCORE, type AnswerRecord } from "../../utils/scoreBadge";
import { sdlcPhases } from "../../data/sdlcData";
import {
  quizQuestions,
  getQuizPhaseLabel,
  getCorrectOptionIds,
} from "../../data/quizData";
import {
  calculateCompetencyScores,
  getWeakCompetencies,
  getRecommendedPhaseForCompetency,
} from "../../utils/competencyMapping";
import {
  getLatestQuizReflection,
  saveQuizReflection,
  type QuizReflection,
} from "../../utils/progressStorage";
import { OptionButton } from "./OptionButton";
import { FeedbackCard } from "./FeedbackCard";
import { SkillWheel } from "./SkillWheel";

/** Chip refleksi pasca-kuis (REQ-GAM-02). */
const REFLECTION_CHIPS = [
  "Menentukan Artefak",
  "Manajemen Konflik/Scope",
  "Normalisasi & Desain",
  "Testing & Deployment",
  "Pemilihan Model",
];

// Confetti di-load secara dinamis hanya saat dibutuhkan (skor lulus),
// sehingga tidak membebani bundle awal.
async function launchConfetti() {
  // Hormati preferensi pengguna yang meminimalkan animasi.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const { default: confetti } = await import("canvas-confetti");
    const duration = 3200;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#FFC908", "#0284C7", "#10B981"],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#FFC908", "#F97316", "#10B981"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  } catch {
    // Gagal memuat modul confetti: selebrasi dilewati tanpa mengganggu UI.
  }
}

interface SummaryScreenProps {
  answers: AnswerRecord[];
  userName: string;
  rawUserName?: string;
  onUserNameChange?: (name: string) => void;
  onRetry: () => void;
  onFocusPhase?: (phaseId: string) => void;
  /** "pre-assessment" bila kuis diikuti tanpa semua 7 fase ditandai paham. */
  mode?: "normal" | "pre-assessment";
  quizPackage?: "full" | "express" | "review";
  onStartFull?: () => void;
}

interface PhaseMastery {
  phaseId: string;
  label: string;
  correct: number;
  total: number;
  pct: number;
}

export function SummaryScreen({
  answers,
  userName,
  rawUserName,
  onUserNameChange,
  onRetry,
  onFocusPhase,
  mode,
  quizPackage = "full",
  onStartFull,
}: SummaryScreenProps) {
  const correct = answers.filter((a) => a.isCorrect).length;
  // Hindari division-by-zero jika answers kosong (defensif)
  const score = answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0;
  const badge = getScoreBadge(score);
  const BadgeIcon = badge.icon;
  const passed = isPassingScore(score);
  const [downloading, setDownloading] = useState(false);
  const [detailQuestionId, setDetailQuestionId] = useState<number | null>(null);
  const closeDetailRef = useRef<HTMLButtonElement>(null);

  // Refleksi pasca-kuis (REQ-GAM-02)
  const [reflectionChips, setReflectionChips] = useState<string[]>([]);
  const [reflectionNote, setReflectionNote] = useState("");
  const [savedReflection, setSavedReflection] = useState<QuizReflection | null>(
    () => getLatestQuizReflection(),
  );
  const [reflectionStatus, setReflectionStatus] = useState("");

  const detailRecord = answers.find((ans) => ans.questionId === detailQuestionId);
  const detailQuestion = quizQuestions.find((q) => q.id === detailQuestionId);

  // Tutup pop up dengan Escape dan pindahkan fokus ke tombol tutup saat dibuka.
  useEffect(() => {
    if (detailQuestionId === null) return;
    closeDetailRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetailQuestionId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailQuestionId]);

  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const mastery = useMemo<PhaseMastery[]>(() => {
    const grouped = new Map<string, { correct: number; total: number }>();
    answers.forEach((ans) => {
      const entry = grouped.get(ans.phaseId) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (ans.isCorrect) entry.correct += 1;
      grouped.set(ans.phaseId, entry);
    });
    return Array.from(grouped.entries()).map(([phaseId, value]) => {
      const phase = sdlcPhases.find((item) => item.id === phaseId);
      return {
        phaseId,
        label: phase?.name ?? phaseId,
        correct: value.correct,
        total: value.total,
        pct: Math.round((value.correct / value.total) * 100),
      };
    });
  }, [answers]);

  // Skill Wheel & Personalized Learning Path (REQ-QZ-03)
  const competencyScores = useMemo(
    () => calculateCompetencyScores(answers),
    [answers],
  );
  const weakCompetencies = useMemo(
    () => getWeakCompetencies(competencyScores),
    [competencyScores],
  );
  const weakPhases = useMemo(
    () => mastery.filter((item) => item.pct < PASS_SCORE),
    [mastery],
  );

  const phaseLabel = (phaseId: string) =>
    sdlcPhases.find((phase) => phase.id === phaseId)?.name ?? phaseId;

  useEffect(() => {
    if (!passed) return;
    const timer = setTimeout(() => void launchConfetti(), 300);
    return () => clearTimeout(timer);
  }, [passed]);

  const handleDownloadBadge = () => {
    setDownloading(true);
    // Allow React to render loading state before synchronous canvas work
    setTimeout(() => {
      generateStoryBadge(
        userName,
        score,
        badge.label,
        correct,
        answers.length,
        badge.subtitle,
      );
      setDownloading(false);
    }, 60);
  };

  const handleMapClick = (questionId: number) => {
    setDetailQuestionId(questionId);
  };

  const toggleReflectionChip = (chip: string) => {
    setReflectionChips((current) =>
      current.includes(chip)
        ? current.filter((item) => item !== chip)
        : [...current, chip],
    );
  };

  const handleSaveReflection = () => {
    if (reflectionChips.length === 0 && reflectionNote.trim().length === 0) {
      setReflectionStatus("Pilih minimal satu chip atau tulis catatan singkat.");
      return;
    }
    const reflections = saveQuizReflection({
      chips: reflectionChips,
      note: reflectionNote.trim(),
    });
    setSavedReflection(reflections[0] ?? null);
    setReflectionChips([]);
    setReflectionNote("");
    setReflectionStatus("Refleksi berhasil disimpan.");
  };

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
    >
      {quizPackage === "express" && (
        <div className="mb-6 rounded-xl border-2 border-slate-900 bg-brand-yellow/25 p-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-wider mb-1">
              Hasil Kuis Cepat (7 Soal)
            </p>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Skor ini belum memperbarui rekor skor tertinggi utama. Jika sudah siap, coba Tantangan Lengkap (20 soal) untuk membuka analisis penuh Skill Wheel dan Lencana Utama.
            </p>
          </div>
          {onStartFull && (
            <button
              type="button"
              onClick={onStartFull}
              className="flex-shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow text-xs font-black hover:shadow-neo-sm transition-all min-h-[44px] cursor-pointer"
            >
              Coba Tantangan 20 Soal
            </button>
          )}
        </div>
      )}

      {/* Score ring */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-36 h-36 mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <m.circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={passed ? "#FFC908" : "#F97316"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 52}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - score / 100) }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <m.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="text-4xl font-black text-slate-900"
            >
              {score}
            </m.span>
            <span className="text-xs text-slate-600 font-bold">/ 100</span>
          </div>
        </div>
        <p className="text-sm text-slate-600">
          <strong className="text-slate-800">{correct}</strong> benar dari {answers.length} soal
        </p>
      </div>

      {/* Badge / Certificate card */}
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`border-2 ${badge.border} ${badge.bg} rounded-2xl p-5 mb-6 text-center shadow-neo`}
      >
        <div
          className={`w-14 h-14 rounded-2xl ${badge.dark} flex items-center justify-center mx-auto mb-3 shadow-neo-sm border-2 border-brand-dark`}
        >
          <BadgeIcon className="w-7 h-7 text-brand-yellow" />
        </div>

        {/* Lencana label */}
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg ${badge.dark} mb-3`}>
          <Medal className="w-3.5 h-3.5 text-brand-yellow" />
          <span className="text-xs font-black text-brand-yellow uppercase tracking-widest">
            Lencana Kompetensi
          </span>
        </div>

        {/* Title */}
        <h3 className={`text-xl font-black ${badge.color} mb-1`}>{badge.label}</h3>
        <p className="text-sm text-slate-600 mb-4">{badge.subtitle}</p>

        {/* Personalised recipient */}
        <div className="bg-white/70 rounded-xl border-2 border-current/20 px-4 py-3 mb-3 text-left">
          <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-0.5">
            Diberikan kepada
          </p>
          <p className={`text-base font-black ${badge.color} leading-tight`}>{userName}</p>
        </div>

        {/* Score & date row */}
        <div className="flex items-center justify-center gap-3 text-xs text-slate-600 flex-wrap">
          <span className="flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Skor {score}% &middot; {correct}/{answers.length} Benar
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {today}
          </span>
        </div>

        {passed ? (
          <p className="text-xs text-emerald-700 font-bold mt-3">🎉 Selamat! Kamu telah lulus!</p>
        ) : score >= 60 ? (
          <p className="text-xs text-amber-700 font-bold mt-3">
            Lencana {badge.label} tercapai. Untuk dinyatakan lulus, capai ≥{PASS_SCORE}%.
          </p>
        ) : (
          <p className="text-xs text-slate-600 mt-3">
            Tetap semangat, terus eksplorasi dan coba lagi kapan saja!
          </p>
        )}
      </m.div>

      {/* Konteks diagnostik saat mode Pre-Assessment (REQ-PED-02) */}
      {mode === "pre-assessment" && (
        <div className="mb-6 rounded-xl border-2 border-amber-900 bg-amber-50 p-4 shadow-neo-sm">
          <div className="flex items-start gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-black text-amber-700 uppercase tracking-wider mb-1">
                Konteks Diagnostik — Pre-Assessment
              </p>
              <p className="text-sm text-amber-800 leading-relaxed">
                Kamu menjalani kuis ini sebagai <strong>Pre-Assessment</strong> karena belum menandai semua 7 fase paham. Hasilnya berfungsi sebagai diagnosa titik awal pemahaman, bukan sebagai kelulusan kompetensi akhir.
              </p>
            </div>
          </div>
          <p className="text-xs font-black text-amber-700 mb-1 uppercase tracking-wider">
            Fase yang Disarankan untuk Dipelajari Ulang
          </p>
          <div className="space-y-1">
            {mastery
              .filter((item) => item.pct < PASS_SCORE)
              .map((item) => (
                <div
                  key={item.phaseId}
                  className="flex items-center justify-between gap-3 rounded-lg border-2 border-amber-200 bg-amber-50/50 px-3 py-2"
                >
                  <span className="text-sm font-black text-amber-800">
                    {item.label}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md border border-amber-900 text-amber-700">
                    {item.pct}% tercapai
                  </span>
                  {onFocusPhase && (
                    <button
                      type="button"
                      onClick={() => onFocusPhase(item.phaseId)}
                      className="text-xs font-bold text-amber-700 underline underline-offset-2 hover:text-amber-900 transition-colors min-h-[44px] flex items-center"
                    >
                      Pelajari Ulang
                      <ChevronRight className="w-3 h-3 ml-1" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
          </div>
          {mastery.every((item) => item.pct >= PASS_SCORE) && (
            <p className="mt-3 text-xs text-emerald-700 font-bold">
              Semua fase menunjukkan penguasaan ≥{PASS_SCORE}%. Terus pertahankan!
            </p>
          )}
        </div>
      )}

      {/* Penguasaan per fase */}
      <div className="mb-6">
        <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-3">
          Penguasaan per Fase
        </p>
        <div className="space-y-2">
          {mastery.map((item) => {
            const strong = item.pct >= PASS_SCORE;
            const content = (
              <>
                <div className="text-left">
                  <p className="text-sm font-black text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-600">
                    {item.correct}/{item.total} benar &middot; {item.pct}%
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-black px-2 py-1 rounded-lg border-2 ${
                      strong
                        ? "bg-emerald-50 border-emerald-900 text-emerald-700"
                        : "bg-amber-50 border-amber-900 text-amber-700"
                    }`}
                  >
                    {strong ? "Kuat" : "Perlu penguatan"}
                  </span>
                  {onFocusPhase && (
                    <ChevronRight className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  )}
                </div>
              </>
            );

            return onFocusPhase ? (
              <button
                key={item.phaseId}
                type="button"
                onClick={() => onFocusPhase(item.phaseId)}
                className="w-full flex items-center justify-between gap-3 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 hover:border-slate-900 hover:shadow-neo-sm transition-all"
                aria-label={`Lihat materi fase ${item.label}`}
              >
                {content}
              </button>
            ) : (
              <div
                key={item.phaseId}
                className="w-full flex items-center justify-between gap-3 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5"
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>

      {/* Skill Wheel 5 kompetensi (REQ-QZ-03) */}
      <div className="mb-6">
        <SkillWheel scores={competencyScores} />
      </div>

      {/* Personalized Learning Path (REQ-QZ-03) */}
      <div className="mb-6 rounded-2xl border-2 border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-600">
            Personalized Learning Path
          </p>
        </div>

        {weakPhases.length === 0 && weakCompetencies.length === 0 ? (
          <p className="flex items-start gap-2 text-sm font-bold text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            Semua fase dan kompetensi sudah ≥{PASS_SCORE}%. Pertahankan ritme belajarmu!
          </p>
        ) : (
          <div className="space-y-4">
            {weakPhases.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-black text-amber-700">
                  Fase dengan penguasaan &lt; {PASS_SCORE}%
                </p>
                <div className="space-y-1.5">
                  {weakPhases.map((item) => (
                    <div
                      key={item.phaseId}
                      className="flex items-center justify-between gap-2 rounded-lg border-2 border-amber-200 bg-amber-50/60 px-3 py-2"
                    >
                      <span className="text-sm font-black text-amber-800">
                        {item.label}
                      </span>
                      <span className="text-[10px] font-black text-amber-700">
                        {item.pct}%
                      </span>
                      {onFocusPhase && (
                        <button
                          type="button"
                          onClick={() => onFocusPhase(item.phaseId)}
                          className="flex min-h-[44px] items-center text-xs font-bold text-amber-700 underline underline-offset-2 transition-colors hover:text-amber-900"
                        >
                          Pelajari Ulang
                          <ChevronRight className="ml-1 h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {weakCompetencies.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-black text-sky-700">
                  Kompetensi yang perlu diperkuat
                </p>
                <div className="space-y-1.5">
                  {weakCompetencies.map((item) => {
                    const suggestedPhase =
                      getRecommendedPhaseForCompetency(item.key, answers);
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 rounded-lg border-2 border-sky-200 bg-sky-50/60 px-3 py-2"
                      >
                        <span className="text-sm font-black text-sky-800">
                          {item.label}
                        </span>
                        <span className="text-[10px] font-black text-sky-700">
                          {item.pct}%
                        </span>
                        {onFocusPhase && (
                          <button
                            type="button"
                            onClick={() => onFocusPhase(suggestedPhase)}
                            className="flex min-h-[44px] items-center text-xs font-bold text-sky-700 underline underline-offset-2 transition-colors hover:text-sky-900"
                          >
                            Pelajari Fase {phaseLabel(suggestedPhase)}
                            <ChevronRight className="ml-1 h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Answer map */}
      <div className="mb-6">
        <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-3">Peta Jawaban</p>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {answers.map((ans) => (
            <button
              key={ans.questionId}
              type="button"
              onClick={() => handleMapClick(ans.questionId)}
              aria-label={`Soal ${ans.questionId}, ${ans.isCorrect ? "benar" : "salah"}. Buka detail jawaban.`}
              aria-haspopup="dialog"
              className={`aspect-square rounded-xl flex items-center justify-center text-sm font-black border-2 transition-transform hover:-translate-y-0.5
                ${
                  ans.isCorrect
                    ? "bg-emerald-50 border-emerald-900 text-emerald-700 shadow-neo-green"
                    : "bg-rose-50 border-rose-900 text-rose-700"
                }`}
            >
              {ans.questionId}
            </button>
          ))}
        </div>
      </div>

      {/* Personalisasi nama pada Lencana Kompetensi sebelum unduh PNG */}
      {onUserNameChange && (
        <div className="mb-5 rounded-xl border-2 border-slate-200 bg-slate-50 p-4 text-left">
          <label
            htmlFor="summary-badge-name"
            className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Nama pada Lencana Kompetensi
          </label>
          <input
            id="summary-badge-name"
            type="text"
            value={rawUserName ?? ""}
            onChange={(e) => onUserNameChange(e.target.value)}
            placeholder="Pembelajar SDLC"
            maxLength={48}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-900 bg-white text-slate-900 font-semibold text-sm placeholder:text-slate-500 placeholder:font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 min-h-[44px]"
          />
          <p className="mt-1.5 text-xs text-slate-600">
            Nama ini akan dicetak pada lencana PNG (bawaan: <strong>Pembelajar SDLC</strong>).
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap justify-center">
        <m.button
          whileHover={{ y: -2 }}
          whileTap={{ y: 1 }}
          onClick={onRetry}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 bg-white border-2 border-slate-900 text-slate-800 font-black rounded-xl hover:shadow-neo text-sm transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Coba Kuis Lagi
        </m.button>
        <m.button
          whileHover={{ y: -2 }}
          whileTap={{ y: 1 }}
          onClick={handleDownloadBadge}
          disabled={downloading}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 bg-brand-yellow border-2 border-brand-dark text-brand-dark font-black rounded-xl hover:shadow-neo text-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {downloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Membuat Badge…
            </>
          ) : (
            <>
              <Download className="w-4 h-4" /> Unduh Badge IG Story (PNG)
            </>
          )}
        </m.button>
      </div>

      {/* Reflection prompt pasca-kuis (REQ-GAM-02) */}
      <div className="mt-6 rounded-2xl border-2 border-slate-200 bg-white p-4">
        <div className="mb-2 flex items-center gap-2">
          <Target className="h-4 w-4 text-sky-700" aria-hidden="true" />
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-600">
            Refleksi Pasca-Kuis
          </p>
        </div>
        <p className="mb-3 text-sm font-bold text-slate-800">
          Dari kuis ini, bagian atau konsep apa yang paling menantang bagi Anda?
        </p>

        <div
          className="mb-3 flex flex-wrap gap-2"
          role="group"
          aria-label="Pilih konsep yang paling menantang"
        >
          {REFLECTION_CHIPS.map((chip) => {
            const selected = reflectionChips.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleReflectionChip(chip)}
                className={`rounded-lg border-2 px-3 py-2 text-xs font-bold transition-all ${
                  selected
                    ? "border-slate-900 bg-brand-yellow text-brand-dark shadow-neo-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-900"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <label htmlFor="reflection-note" className="sr-only">
          Catatan refleksi tambahan
        </label>
        <textarea
          id="reflection-note"
          value={reflectionNote}
          onChange={(event) => setReflectionNote(event.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Catatan tambahan (opsional)…"
          className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-slate-900 focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p
            aria-live="polite"
            className={`text-xs font-bold ${
              reflectionStatus.startsWith("Refleksi berhasil")
                ? "text-emerald-700"
                : "text-amber-700"
            }`}
          >
            {reflectionStatus}
          </p>
          <button
            type="button"
            onClick={handleSaveReflection}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-slate-900 bg-brand-yellow px-4 py-2 text-sm font-black text-brand-dark transition-all hover:shadow-neo-sm"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Simpan Refleksi
          </button>
        </div>

        {savedReflection && (
          <div className="mt-3 rounded-lg border-2 border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-[10px] font-black uppercase tracking-wider text-slate-600">
              Refleksi tersimpan terakhir
            </p>
            <p className="text-xs leading-relaxed text-slate-700">
              {savedReflection.chips.length > 0
                ? savedReflection.chips.join(" · ")
                : "Tanpa chip"}
              {savedReflection.note ? ` — ${savedReflection.note}` : ""}
            </p>
          </div>
        )}
      </div>

      {/* Pop up detail peta jawaban: menghindari scroll panjang ke mode review. */}
      {detailQuestion && detailRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-slate-900/60"
            onClick={() => setDetailQuestionId(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="answer-detail-title"
            className="relative w-full sm:max-w-2xl max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border-2 border-slate-900 bg-white p-4 sm:p-5 shadow-neo"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p
                  id="answer-detail-title"
                  className="font-black text-base text-slate-900"
                >
                  Detail Soal {detailQuestion.id}
                </p>
                <p className="text-xs text-slate-600 font-semibold mt-0.5">
                  Fase {getQuizPhaseLabel(detailQuestion.phase)} ·{" "}
                  <span
                    className={
                      detailRecord.isCorrect
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }
                  >
                    {detailRecord.isCorrect ? "Benar" : "Salah"} pada percobaan pertama
                  </span>
                </p>
              </div>
              <button
                ref={closeDetailRef}
                type="button"
                onClick={() => setDetailQuestionId(null)}
                className="flex items-center justify-center w-11 h-11 rounded-xl border-2 border-slate-900 bg-white text-slate-700 hover:bg-slate-50 transition-colors flex-shrink-0"
                aria-label="Tutup detail jawaban"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-slate-600 italic mb-2 leading-relaxed">
              {detailQuestion.scenario}
            </p>
            <p className="font-black text-sm text-slate-900 mb-3">
              {detailQuestion.question}
            </p>

            {detailQuestion.type === "matching" ? (
              <div className="space-y-2 mb-3">
                {(detailQuestion.pairs ?? []).map((pair) => {
                  const chosen = detailRecord.selectedPairs?.[pair.leftId];
                  const correct = detailQuestion.correctPairs?.[pair.leftId];
                  const isPairCorrect = chosen === correct;
                  const chosenText =
                    detailQuestion.pairs?.find((item) => item.rightId === chosen)
                      ?.rightText ?? "Belum dipilih";
                  const correctText =
                    detailQuestion.pairs?.find((item) => item.rightId === correct)
                      ?.rightText ?? "-";
                  return (
                    <div
                      key={pair.leftId}
                      className={`rounded-xl border-2 p-2.5 ${
                        isPairCorrect
                          ? "border-emerald-900 bg-emerald-50"
                          : "border-rose-900 bg-rose-50"
                      }`}
                    >
                      <p className="text-[11px] font-black text-slate-700 uppercase tracking-wide">
                        {pair.leftText}
                      </p>
                      <p className="text-sm text-slate-700">
                        Jawabanmu: <strong>{chosenText}</strong>
                      </p>
                      {!isPairCorrect && (
                        <p className="text-sm text-emerald-700">
                          Kunci: <strong>{correctText}</strong>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2 mb-3">
                {detailQuestion.options.map((opt) => {
                  const selected =
                    detailQuestion.type === "sata"
                      ? (
                          detailRecord.selectedOptionIds ??
                          detailRecord.selectedOptionId.split(",")
                        ).includes(opt.id)
                      : detailRecord.selectedOptionId === opt.id;
                  return (
                    <OptionButton
                      key={opt.id}
                      optionId={opt.id}
                      text={opt.text}
                      selected={selected}
                      answered
                      readOnly
                      inputType={
                        detailQuestion.type === "sata" ? "checkbox" : "radio"
                      }
                      isCorrect={getCorrectOptionIds(detailQuestion).includes(
                        opt.id,
                      )}
                    />
                  );
                })}
              </div>
            )}

            <FeedbackCard
              question={detailQuestion}
              selectedOptionId={detailRecord.selectedOptionId}
              selectedOptionIds={detailRecord.selectedOptionIds}
              selectedPairs={detailRecord.selectedPairs}
              isCorrect={detailRecord.isCorrect}
              phaseId={detailQuestion.phase}
              hint={detailQuestion.hint}
              onFocusPhase={onFocusPhase}
            />

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailQuestionId(null)}
                className="px-4 py-2.5 rounded-xl border-2 border-slate-900 bg-brand-yellow text-brand-dark text-sm font-black hover:shadow-neo-sm transition-all min-h-[44px]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </m.div>
  );
}
