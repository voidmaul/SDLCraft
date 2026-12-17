import { m } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";

interface OptionButtonProps {
  optionId: string;
  /** Huruf tampilan posisi visual (A, B, C, D) pada sesi saat ini. */
  displayLabel?: string;
  text: string;
  selected: boolean;
  answered: boolean;
  isCorrect: boolean;
  /** Tampilkan sorotan hijau untuk kunci jawaban saat mode review/pembahasan dibuka. */
  revealCorrect?: boolean;
  onClick?: () => void;
  /** Mode baca-saja: render sebagai elemen statis, bukan tombol. */
  readOnly?: boolean;
  id?: string;
  tabIndex?: number;
  /** radio untuk single-choice, checkbox untuk SATA. */
  inputType?: "radio" | "checkbox";
  onKeyDown?: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

export function OptionButton({
  optionId,
  displayLabel,
  text,
  selected,
  answered,
  isCorrect,
  revealCorrect = true,
  onClick,
  readOnly = false,
  id,
  tabIndex,
  inputType = "radio",
  onKeyDown,
}: OptionButtonProps) {
  let containerClass = "bg-white border-slate-200 hover:border-slate-900 hover:shadow-neo-sm cursor-pointer";
  let labelClass = "bg-slate-100 text-slate-700 border-slate-200";
  let iconEl: React.ReactNode = null;

  if (answered) {
    if (isCorrect && revealCorrect) {
      containerClass = "bg-emerald-50 border-emerald-900 shadow-neo-green cursor-default";
      labelClass = "bg-emerald-700 text-white border-emerald-900";
      iconEl = <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" aria-hidden="true" />;
    } else if (selected && !isCorrect) {
      containerClass = "bg-rose-50 border-rose-900 cursor-default";
      labelClass = "bg-rose-700 text-white border-rose-900";
      iconEl = <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" aria-hidden="true" />;
    } else {
      containerClass = "bg-white border-slate-100 opacity-50 cursor-default";
    }
  } else if (selected) {
    containerClass = "bg-brand-yellow/10 border-brand-dark shadow-neo-sm cursor-pointer";
    labelClass = "bg-brand-dark text-brand-yellow border-brand-dark";
  }

  const baseClass = `w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-left transition-all duration-150 min-h-[44px] ${containerClass}`;

  const visibleLabel = displayLabel ?? optionId;
  const content = (
    <>
      <span
        className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center flex-shrink-0 uppercase border-2 ${labelClass}`}
      >
        {visibleLabel}
      </span>
      <span className="text-sm text-slate-700 leading-relaxed flex-1">{text}</span>
      {iconEl}
    </>
  );

  if (readOnly) {
    return (
      <div className={baseClass} aria-label={`Opsi ${visibleLabel}: ${text}`}>
        {content}
      </div>
    );
  }

  return (
    <m.button
      type="button"
      id={id}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      whileHover={!answered ? { y: -1 } : {}}
      whileTap={!answered ? { y: 1 } : {}}
      onClick={!answered ? onClick : undefined}
      role={inputType}
      aria-checked={selected}
      className={baseClass}
    >
      {content}
    </m.button>
  );
}
