import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { GlossaryEntry } from "../data/glossary";
import {
  getAllGlossaryEntries,
  splitTextByGlossary,
} from "../utils/glossaryMatcher";

interface GlossaryTextProps {
  text: string;
  /** Daftar istilah kustom; default seluruh glosarium dari semua fase. */
  entries?: GlossaryEntry[];
  className?: string;
}

interface TooltipPosition {
  top: number;
  left: number;
  width: number;
  placeAbove: boolean;
}

const TOOLTIP_MAX_WIDTH = 288;
const VIEWPORT_MARGIN = 8;

/**
 * Istilah glosarium interaktif. Tooltip dirender lewat portal ke `body`
 * sehingga tidak terpotong oleh `overflow-hidden` milik kartu induk, dan
 * posisinya dijaga tetap di dalam viewport pada layar mobile.
 */
function GlossaryTerm({
  value,
  term,
  definition,
  theme,
}: {
  value: string;
  term: string;
  definition: string;
  theme?: string;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    width: TOOLTIP_MAX_WIDTH,
    placeAbove: true,
  });
  const rawId = useId();
  const tooltipId = `glossary-tip-${rawId.replace(/:/g, "")}`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const trigger = triggerRef.current;
    if (!open || !trigger) return;

    const updatePosition = () => {
      const rect = trigger.getBoundingClientRect();
      const width = Math.min(TOOLTIP_MAX_WIDTH, window.innerWidth - 16);
      const center = rect.left + rect.width / 2;
      const left = Math.min(
        Math.max(center - width / 2, VIEWPORT_MARGIN),
        window.innerWidth - width - VIEWPORT_MARGIN,
      );
      const placeAbove = rect.top > 150;
      setPosition({
        top: placeAbove ? rect.top - 8 : rect.bottom + 8,
        left,
        width,
        placeAbove,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            event.stopPropagation();
          }
        }}
        className={`inline cursor-help rounded-sm border-b-2 border-dotted border-slate-700 px-0.5 py-0 font-semibold text-slate-900 underline-offset-2 transition-colors hover:bg-brand-yellow/40 focus-visible:bg-brand-yellow/40 ${
          theme ?? ""
        }`}
      >
        {value}
        <span className="sr-only"> (istilah glosarium)</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            role="tooltip"
            id={tooltipId}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: position.width,
              transform: position.placeAbove
                ? "translateY(-100%)"
                : undefined,
            }}
            className="pointer-events-none z-[80] block rounded-xl border-2 border-slate-900 bg-white p-3 text-left shadow-neo"
          >
            <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Glosarium
            </span>
            <span className="mt-0.5 block text-xs font-black text-slate-900">
              {term}
            </span>
            <span className="mt-1 block text-xs font-medium leading-relaxed text-slate-700">
              {definition}
            </span>
          </span>,
          document.body,
        )}
    </>
  );
}

/**
 * Render teks aman dengan istilah glosarium yang dapat di-hover/fokus/tap.
 * Menggunakan node React, bukan `dangerouslySetInnerHTML`, sehingga konten
 * berbahaya tetap ditampilkan sebagai teks biasa.
 */
export default function GlossaryText({
  text,
  entries,
  className,
}: GlossaryTextProps) {
  const glossaryEntries = useMemo(
    () => entries ?? getAllGlossaryEntries(),
    [entries],
  );
  const segments = useMemo(
    () => splitTextByGlossary(text, glossaryEntries),
    [text, glossaryEntries],
  );

  return (
    <span className={className}>
      {segments.map((segment, index) =>
        segment.type === "term" ? (
          <GlossaryTerm
            key={`${segment.term}-${index}`}
            value={segment.value}
            term={segment.term}
            definition={segment.definition}
          />
        ) : (
          <span key={`text-${index}`}>{segment.value}</span>
        ),
      )}
    </span>
  );
}
