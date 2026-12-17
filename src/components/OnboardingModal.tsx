import { useCallback, useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { ArrowRight, CheckCircle2, Layers, BookOpen, Trophy } from "lucide-react";
import { storage } from "../utils/progressStorage";

type SlideId = 1 | 2 | 3 | 4;

interface Slide {
  id: SlideId;
  title: string;
  body: string;
  icon: React.ElementType;
}

const STORAGE_KEY = "sdlc_onboarding_done";
const TOTAL_SLIDES = 4;

const SLIDES: Slide[] = [
  {
    id: 1,
    title: "Navigasi Roadmap 7 Fase",
    body: "Klik setiap kartu fase dari Planning hingga Maintenance untuk membuka detailnya. Setiap fase menyimpan tujuan, peran, artefak, studi kasus, dan latihan praktik.",
    icon: Layers,
  },
  {
    id: 2,
    title: "Bedah Detail Fase (5 Tab Materi)",
    body: "Gunakan 5 tab — Tujuan, Peran & Tim, Artefak, Studi Kasus, dan Latihan — untuk memahami praktik industri setiap fase secara menyeluruh.",
    icon: BookOpen,
  },
  {
    id: 3,
    title: "Catat Kemajuan dengan \"Tandai Paham\"",
    body: "Tandai fase yang sudah kamu pahami. Progress bar memperbarui otomatis dan tersimpan di perangkatmu sehingga tidak hilang saat halaman di-refresh.",
    icon: CheckCircle2,
  },
  {
    id: 4,
    title: "Simulator Model & Kuis Studi Kasus",
    body: "Coba Model Matcher, kerjakan kuis skenario nyata, dapatkan pembahasan mendalam, dan klaim badge IG Story sebagai bukti penguasaanmu.",
    icon: Trophy,
  },
];

interface OnboardingModalProps {
  /** Saat true (dari tombol "Panduan" di Navbar/Footer), paksa modal terbuka. */
  open?: boolean;
  onClose?: () => void;
}

export default function OnboardingModal({ open: openProp, onClose }: OnboardingModalProps) {
  const [visible, setVisible] = useState(() => storage.getItem(STORAGE_KEY) !== "true");
  const [currentSlide, setCurrentSlide] = useState<SlideId>(1);
  const modalRef = useRef<HTMLDivElement>(null);

  const handleSkip = useCallback(() => {
    try {
      storage.setItem(STORAGE_KEY, "true");
    } catch {
      // Abaikan error penyimpanan; modal tetap ditutup.
    }
    setVisible(false);
    onClose?.();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (currentSlide < TOTAL_SLIDES) {
      setCurrentSlide((prev) => (prev + 1) as SlideId);
    } else {
      handleSkip();
    }
  }, [currentSlide, handleSkip]);

  const handlePrevious = useCallback(() => {
    if (currentSlide > 1) setCurrentSlide((prev) => (prev - 1) as SlideId);
  }, [currentSlide]);

  // Sinkronkan prop `open` dari luar (tombol "Panduan") ke state lokal.
  useEffect(() => {
    if (openProp === true) {
      setVisible(true);
    }
  }, [openProp]);

  // Focus trap + navigasi keyboard saat modal terbuka.
  useEffect(() => {
    if (!visible || !modalRef.current) return;

    const el = modalRef.current;

    const focusable = () =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        ),
      ).filter((node) => !node.hasAttribute("disabled"));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleSkip();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrevious();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const nodes = focusable();
        if (nodes.length === 0) return;
        const current = nodes.indexOf(document.activeElement as HTMLElement);
        if (event.shiftKey) {
          nodes[current <= 0 ? nodes.length - 1 : current - 1]?.focus();
        } else {
          nodes[current >= nodes.length - 1 ? 0 : current + 1]?.focus();
        }
      }
    };

    // Fokus elemen interaktif pertama saat modal dibuka.
    focusable()[0]?.focus();

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, handleSkip, handleNext, handlePrevious]);

  const slide = SLIDES.find((s) => s.id === currentSlide)!;
  const Icon = slide.icon;
  const isLast = currentSlide === TOTAL_SLIDES;

  if (!visible) return null;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/85 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <m.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.25 }}
        ref={modalRef}
        className="w-full max-w-md rounded-3xl border-2 border-slate-900 bg-white shadow-neo overflow-hidden flex flex-col"
      >
        {/* Header: judul + tombol Lewati Tutorial */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-dark" aria-hidden="true" />
            <h3 id="onboarding-title" className="text-sm font-black text-slate-900 leading-tight">
              {`Panduan Singkat ${currentSlide}/${TOTAL_SLIDES}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Lewati Tutorial"
            className="text-xs font-bold text-slate-600 hover:text-slate-900 underline underline-offset-4 hover:decoration-slate-900 transition-colors min-h-[44px] flex items-center"
          >
            Lewati Tutorial
          </button>
        </div>

        {/* Isi slide */}
        <div className="px-6 py-7 flex-1 text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-yellow/10 border-2 border-brand-dark flex items-center justify-center mx-auto mb-6 shadow-neo-sm">
            <Icon className="w-7 h-7 text-brand-dark" aria-hidden="true" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-3 leading-tight">
            {slide.title}
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed max-w-sm mx-auto">
            {slide.body}
          </p>
        </div>

        {/* Step indicator dots */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Lihat slide ${n}`}
                aria-current={currentSlide === n ? "step" : undefined}
                onClick={() => setCurrentSlide(n as SlideId)}
                className={`w-2 h-2 rounded-full transition-colors min-h-[44px] flex items-center justify-center ${
                  currentSlide === n ? "bg-brand-dark" : "bg-slate-300"
                }`}
              >
                <span className="sr-only">{n}</span>
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-2.5">
            {`${currentSlide} / ${TOTAL_SLIDES}`}
          </p>
        </div>

        {/* Navigasi tombol */}
        <div className="px-6 py-5 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
          <button
            type="button"
            disabled={currentSlide === 1}
            onClick={handlePrevious}
            className={`px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all min-h-[44px] ${
              currentSlide === 1
                ? "text-slate-300 border-slate-300 bg-slate-100 cursor-not-allowed"
                : "text-slate-900 border-slate-900 bg-white hover:bg-slate-50"
            }`}
          >
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-3 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow font-black text-sm shadow-neo hover:shadow-neo-yellow transition-all min-h-[44px] flex items-center gap-2"
          >
            {isLast ? "Mulai Belajar" : "Lanjut"}
            {currentSlide < TOTAL_SLIDES && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </m.div>
    </m.div>
  );
}
