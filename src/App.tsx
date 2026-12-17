import { useState, useEffect, lazy, Suspense, useCallback } from "react";
import {
  m,
  AnimatePresence,
  LazyMotion,
  domAnimation,
  MotionConfig,
} from "framer-motion";
import {
  Layers,
  HelpCircle,
  Menu,
  X,
  GraduationCap,
  ArrowRight,
  BookOpen,
  Terminal,
  Zap,
  Users,
  Volume2,
  VolumeX,
  Mail,
  ChevronDown,
  CheckCircle2,
  Download,
  ExternalLink,
  Send,
} from "lucide-react";
import { sdlcPhases } from "./data/sdlcData";
import SdlcRoadmap from "./components/SdlcRoadmap";
import OnboardingModal from "./components/OnboardingModal";
import ProgressManagerModal from "./components/ProgressManagerModal";
import { ContactModal } from "./components/ContactModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AudioProvider } from "./context/AudioContext";
import { useAudio } from "./hooks/useAudio";
import { observeLazySections } from "./utils/sectionObserver";
import { getItem, setItem, STORAGE_KEYS } from "./utils/progressStorage";

// Section di bawah lipat layar dimuat secara lazy agar bundle awal ringan.
const ModelComparison = lazy(() => import("./components/ModelComparison"));
const QuizSection = lazy(() => import("./components/QuizSection"));

function SkeletonLine({
  w = "w-full",
  h = "h-4",
  radius = "rounded-lg",
  ...rest
}: {
  w?: string;
  h?: string;
  radius?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-slate-200 ${radius} ${w} ${h} animate-pulse ${rest.className ?? ""}`}
    />
  );
}

function SkeletonCard({
  title = "Skeleton Section",
  label,
}: {
  title?: string;
  label?: string;
}) {
  return (
    <div
      className="bg-white rounded-2xl border-2 border-slate-900 shadow-neo overflow-hidden min-h-[320px] flex flex-col"
      role="status"
      aria-label={`Memuat ${label ?? title}`}
    >
      <div className="p-6">
        <SkeletonLine w="w-1/3" h="h-4" className="mb-4" />
        <SkeletonLine w="w-full" h="h-10" className="mb-6" />
        <SkeletonLine w="w-3/4" h="h-4" className="mb-3" />
        <SkeletonLine w="w-1/2" h="h-4" className="mb-3" />
      </div>
      <div className="flex-1 p-6 space-y-3">
        <SkeletonLine w="w-full" h="h-16" className="bg-slate-100" />
        <SkeletonLine w="w-2/3" h="h-16" className="bg-slate-100" />
        <SkeletonLine w="w-full" h="h-16" className="bg-slate-100" />
        <SkeletonLine w="w-1/2" h="h-16" className="bg-slate-100" />
      </div>
      <div className="p-4 border-t border-slate-100">
        <SkeletonLine w="w-1/2" h="h-10" />
        <SkeletonLine w="w-1/3" h="h-10" className="mt-3" />
      </div>
    </div>
  );
}

function SectionFallback({ label }: { label: string }) {
  const isComparison = label.includes("Waterfall") || label.includes("Model");
  return (
    <div className="py-14 sm:py-20 px-4 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <SkeletonCard
          title={isComparison ? "Simulator Model SDLC" : "Kuis Studi Kasus"}
          label={label}
        />
      </div>
    </div>
  );
}

type NavSection = "roadmap" | "comparison" | "quiz";

const navItems: { id: NavSection; label: string; icon: React.ElementType }[] = [
  { id: "roadmap", label: "SDLC Roadmap", icon: Layers },
  { id: "comparison", label: "Waterfall vs Agile", icon: BookOpen },
  { id: "quiz", label: "Kuis Studi Kasus", icon: HelpCircle },
];

const smoothScrollTo = (id: string, duration = 550) => {
  const target = document.getElementById(id);
  if (!target) return;

  const headerOffset = 96;
  const targetTop =
    target.getBoundingClientRect().top + window.scrollY - headerOffset;
  const startTop = window.scrollY;
  const distance = targetTop - startTop;
  if (Math.abs(distance) < 2) return;

  let startTime: number | null = null;
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (timestamp: number) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startTop + distance * easeInOutCubic(progress));
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
};

const scrollToHero = () => {
  smoothScrollTo("hero");
};

interface NavbarProps {
  learnedCount: number;
  totalPhases: number;
  progressPct: number;
  onOpenOnboarding: () => void;
}

function Navbar({
  learnedCount,
  totalPhases,
  progressPct,
  onOpenOnboarding,
}: NavbarProps) {
  const { muted, toggleMute } = useAudio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>("roadmap");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSection);
          }
        });
      },
      {
        rootMargin: "-20% 0px -60% 0px",
      },
    );

    const sections: NavSection[] = ["roadmap", "comparison", "quiz"];
    const disconnectLazyObserver = observeLazySections(sections, observer);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      disconnectLazyObserver();
      observer.disconnect();
    };
  }, []);

  const scrollTo = (id: NavSection) => {
    setMobileOpen(false);
    setActiveSection(id);
    smoothScrollTo(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b-2 border-slate-900 shadow-neo-sm"
          : "bg-slate-50/90 backdrop-blur-sm border-b-2 border-slate-200"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          type="button"
          className="flex items-center gap-2.5 cursor-pointer text-left"
          onClick={scrollToHero}
          aria-label="Kembali ke bagian atas halaman"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-yellow flex items-center justify-center border-2 border-slate-900 shadow-neo-sm">
            <GraduationCap
              className="w-4 h-4 text-slate-900"
              strokeWidth={2.5}
            />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 leading-tight tracking-tight">
              SDLCraft
            </p>
            <p className="text-[10px] text-slate-600 leading-tight font-mono">
              Belajar SDLC Interaktif
            </p>
          </div>
        </button>

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-1.5"
          aria-label="Navigasi Utama"
        >
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 border-2
                ${
                  activeSection === id
                    ? "bg-brand-yellow text-slate-900 border-slate-900 shadow-neo-sm"
                    : "text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-900 hover:bg-white"
                }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <m.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMute}
            className="p-2 rounded-lg border-2 border-slate-900 bg-white text-slate-700 hover:bg-brand-yellow hover:text-slate-900 transition-colors shadow-neo-sm"
            title={muted ? "Aktifkan Audio" : "Matikan Audio"}
            aria-label={muted ? "Aktifkan Audio" : "Matikan Audio"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </m.button>
          <button
            type="button"
            onClick={onOpenOnboarding}
            aria-label="Buka Panduan (tutorial FTUE)"
            className="p-2 rounded-lg border-2 border-slate-900 bg-white text-slate-700 hover:bg-brand-yellow hover:text-slate-900 transition-colors shadow-neo-sm min-h-[44px] flex items-center justify-center"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Panduan</span>
          </button>
          <button
            className="md:hidden p-2 rounded-lg border-2 border-slate-900 bg-white text-slate-700 hover:bg-brand-yellow hover:text-slate-900 transition-colors shadow-neo-sm"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu navigasi"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Global Linear Progress Bar di bagian bawah header */}
      <div className="border-t border-slate-200/60 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between gap-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Progres Belajar
            </span>
            <span className="text-sm font-black text-slate-900">
              {`${learnedCount} / ${totalPhases} Fase`}
            </span>
          </div>
          <div
            className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden border border-slate-300/40"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progres belajar ${learnedCount} dari ${totalPhases} fase`}
          >
            <div className="h-full bg-brand-yellow rounded-full" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-white border-t-2 border-slate-900 px-4 pb-4 pt-2 shadow-neo"
          >
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-100 text-left mt-1 border-2 border-transparent hover:border-slate-900 transition-all"
              >
                <span className="w-8 h-8 rounded-lg bg-brand-yellow border-2 border-slate-900 flex items-center justify-center flex-shrink-0 shadow-neo-sm">
                  <Icon className="w-4 h-4 text-slate-900" />
                </span>
                {label}
              </button>
            ))}
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function HeroSection() {
  const scrollToRoadmap = () => smoothScrollTo("roadmap");

  const features = [
    {
      icon: Layers,
      label: "7 Alur Terarah",
      sub: "Pahami alur kerja tim dari nol sampai rilis",
    },
    {
      icon: Terminal,
      label: "Studi Kasus Ilustratif",
      sub: "Kupas tuntas contoh proyek lapangan",
    },
    {
      icon: Zap,
      label: "Simulator Model Kerja",
      sub: "Temukan kecocokan Waterfall dan Agile",
    },
    {
      icon: Users,
      label: "Kuis Praktis Interaktif",
      sub: "Asah insting analis dan raih lencana kamu",
    },
  ];

  const learningOutcomes = [
    "Menjelaskan alur dan keterkaitan 7 fase SDLC secara runtut.",
    "Mengidentifikasi tanggung jawab peran stakeholder profesional di setiap fase.",
    "Menganalisis studi kasus proyek nyata beserta artefak input-output standarnya.",
    "Memilih model kerja (Waterfall, Agile Scrum, atau Hybrid) berdasarkan karakteristik proyek.",
    "Menyelesaikan skenario evaluasi kuis dengan skor kelulusan minimal 70%.",
  ];

  // Di desktop daftar langsung terbuka; di mobile kecil default ringkas agar CTA
  // utama tetap mudah dijangkau tanpa scroll berlebihan.
  const [showOutcomes, setShowOutcomes] = useState(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    )
      return false;
    return window.matchMedia("(min-width: 640px)").matches;
  });

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex flex-col items-center justify-center px-4 pt-28 pb-16 bg-slate-50 overflow-hidden"
    >
      {/* Dot grid background - light neobrutalism pattern */}
      <div
        className="absolute inset-0 opacity-100 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(15, 23, 42, 0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "24px 24px",
        }}
      />
      {/* Top horizontal rule accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-yellow border-b border-slate-900/10" />

      <m.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative text-center w-full max-w-4xl mx-auto"
      >
        {/* Pill highlight */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-yellow border-2 border-slate-900 shadow-neo-sm mb-5">
          <Zap className="w-3.5 h-3.5 text-slate-900 fill-slate-900" />
          <span className="text-xs font-black text-slate-900 tracking-wide">
            Eksplorasi Siklus Pengembangan Perangkat Lunak Jadi Lebih
            Menyenangkan
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-slate-900 leading-[1.08] mb-5 tracking-tight">
          Paham Alur{" "}
          <span className="relative inline-block mx-1">
            <span className="relative z-10 px-2.5 py-0.5 text-slate-900 bg-brand-yellow rounded-xl border-2 border-slate-900 shadow-neo-sm">
              SDLC
            </span>
          </span>
          <br />
          Lebih Nyata dan Seru.
        </h1>

        <p className="text-slate-700 text-base sm:text-lg mb-3 max-w-2xl mx-auto leading-relaxed font-medium">
          Tempat belajar santai untuk kamu yang penasaran bagaimana aplikasi
          digital dibangun oleh tim profesional. Mulai dari obrolan kebutuhan
          bareng klien, perancangan sistem, pengujian menyeluruh, hingga
          aplikasi sukses digunakan banyak orang.
        </p>

        <p className="text-slate-600 text-sm mb-8 max-w-xl mx-auto hidden sm:block">
          Mari eksplorasi setiap tahapan secara visual, coba simulasi pemilihan
          model kerja, dan uji insting kamu lewat skenario nyata di dunia kerja.
        </p>

        <div className="flex flex-col w-full">
          {/* Feature cards: 2 col on mobile, 4 col on sm+ */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 w-full max-w-3xl mx-auto mb-9">
            {features.map(({ icon: Icon, label, sub }, i) => (
              <m.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="bg-white border-2 border-slate-900 rounded-2xl p-3 sm:p-3.5 text-left shadow-neo-sm hover:shadow-neo hover:-translate-y-0.5 transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-100 border-2 border-slate-900 flex items-center justify-center mb-2 shadow-neo-sm">
                  <Icon className="w-4 h-4 text-slate-900" strokeWidth={2.5} />
                </div>
                <p className="text-slate-900 text-xs sm:text-sm font-black leading-snug">
                  {label}
                </p>
                <p className="text-slate-600 text-[11px] sm:text-xs mt-1 leading-relaxed">
                  {sub}
                </p>
              </m.div>
            ))}
          </div>

          {/* CTA: stack on mobile, tetap dekat dengan fitur utama */}
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center w-full sm:w-auto items-center">
            <m.button
              whileHover={{ y: -2, boxShadow: "6px 6px 0px #0F172A" }}
              whileTap={{ y: 1 }}
              onClick={scrollToRoadmap}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 bg-brand-yellow text-slate-900 font-black text-sm rounded-xl border-2 border-slate-900 shadow-neo transition-all cursor-pointer"
            >
              Mulai Jelajahi Alur
              <ArrowRight className="w-4 h-4" />
            </m.button>
            <m.button
              whileHover={{ y: -2, boxShadow: "4px 4px 0px #0F172A" }}
              whileTap={{ y: 1 }}
              onClick={() => smoothScrollTo("quiz")}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 bg-white text-slate-900 font-bold text-sm rounded-xl border-2 border-slate-900 shadow-neo-sm hover:bg-slate-50 transition-all cursor-pointer"
            >
              Langsung Coba Kuis
              <HelpCircle className="w-4 h-4 text-slate-700" />
            </m.button>
          </div>

          {/* Overall learning outcomes: ringkas di mobile, terbuka di desktop */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mt-7 w-full max-w-3xl mx-auto text-left"
          >
            <div className="rounded-2xl border-2 border-slate-900 bg-white shadow-neo-sm overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4 bg-brand-yellow/25 border-b-2 border-slate-900/10">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-brand-yellow border-2 border-slate-900 flex items-center justify-center flex-shrink-0 shadow-neo-sm">
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-slate-900"
                      aria-hidden="true"
                    />
                  </span>
                  <h2 className="text-[11px] sm:text-sm font-black text-slate-900 uppercase tracking-wide leading-tight">
                    Apa yang Akan Kamu Kuasai
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOutcomes((value) => !value)}
                  aria-expanded={showOutcomes}
                  aria-controls="hero-learning-outcomes"
                  className="flex items-center gap-1 flex-shrink-0 rounded-lg border-2 border-slate-900 bg-white px-2.5 py-1.5 text-[10px] sm:text-[11px] font-black text-slate-900 hover:bg-brand-yellow transition-colors shadow-neo-sm"
                >
                  {showOutcomes ? "Ringkas" : "Lihat 5 Capaian"}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showOutcomes ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <div id="hero-learning-outcomes" hidden={!showOutcomes}>
                <ul className="grid gap-1.5 sm:grid-cols-2 p-3 sm:p-4">
                  {learningOutcomes.map((outcome, index) => (
                    <li
                      key={outcome}
                      className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                    >
                      <span className="mt-0.5 w-4 h-4 rounded-md bg-brand-yellow border border-slate-900 text-[9px] font-black text-slate-900 flex items-center justify-center flex-shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-[11px] sm:text-xs font-medium text-slate-700 leading-snug">
                        {outcome}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </m.div>
        </div>
      </m.div>
    </section>
  );
}

interface FooterProps {
  onOpenOnboarding: () => void;
  onOpenProgressManager: () => void;
}

/** Tautan pencarian browser untuk detail sebuah peran industri. */
function roleSearchUrl(role: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(
    `${role} peran tanggung jawab`,
  )}`;
}

function Footer({ onOpenOnboarding, onOpenProgressManager }: FooterProps) {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <footer className="bg-white border-t-2 border-slate-900 text-slate-700 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
          <div>
            <button
              type="button"
              className="flex items-center gap-3 mb-3 cursor-pointer text-left"
              onClick={scrollToHero}
              aria-label="Kembali ke bagian atas halaman"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-yellow border-2 border-slate-900 flex items-center justify-center shadow-neo-sm">
                <GraduationCap className="w-5 h-5 text-slate-900" />
              </div>
              <div>
                <p className="font-black text-slate-900 text-base tracking-tight">
                  SDLCraft
                </p>
                <p className="text-xs text-slate-600 font-mono">
                  Belajar SDLC Interaktif
                </p>
              </div>
            </button>
            <p className="text-xs text-slate-600 max-w-sm leading-relaxed mt-3">
              Ruang belajar interaktif bagi siapa saja yang ingin memahami alur
              kerja tim teknologi dengan cara yang seru dan mudah dipahami.
              Sangat cocok untuk rekan mahasiswa, pemula, maupun kamu yang
              sedang bersiap melangkah ke industri perangkat lunak.
            </p>

            <div className="mt-4 max-w-sm rounded-xl border-2 border-slate-900 bg-brand-yellow/20 px-4 py-3 shadow-neo-sm">
              <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-900 mb-1">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Masukan & Laporan Bug
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                Bantu SDLCraft jadi lebih baik. Punya saran, menemukan bug, atau
                temuan lain? Kirim lewat formulir singkat berikut.
              </p>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-xs font-black text-slate-800 transition-colors hover:bg-brand-yellow hover:text-slate-900"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                Kirim Masukan / Temuan
              </button>
            </div>
            <ContactModal
              open={contactOpen}
              onClose={() => setContactOpen(false)}
            />
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs md:grid-cols-3">
            <div>
              <p className="font-black text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
                Navigasi Cepat
              </p>
              {navItems.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => smoothScrollTo(id)}
                  className="block text-slate-600 hover:text-slate-900 font-bold transition-colors mb-2 text-left"
                >
                  {label}
                </button>
              ))}
            </div>
            <div>
              <p className="font-black text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
                Bantuan & Progres
              </p>
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  aria-label="Buka Panduan (tutorial FTUE)"
                  className="flex items-center gap-1.5 text-left font-bold text-slate-600 transition-colors hover:text-slate-900"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Panduan
                </button>
                <button
                  type="button"
                  onClick={onOpenProgressManager}
                  aria-label="Kelola Progres Belajar (ekspor/impor)"
                  className="flex items-center gap-1.5 text-left font-bold text-slate-600 transition-colors hover:text-slate-900"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Kelola Progres
                </button>
              </div>
            </div>
            <div>
              <p className="font-black text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
                Peran di Industri
              </p>
              {[
                "Business Analyst",
                "System Analyst",
                "Product Owner",
                "Software Developer",
                "QA Engineer",
                "DevOps Engineer",
                "Database Administrator",
              ].map((r) => (
                <a
                  key={r}
                  href={roleSearchUrl(r)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Cari informasi tentang ${r} di browser`}
                  className="group mb-1.5 flex items-center gap-1.5 font-medium text-slate-600 underline-offset-2 transition-colors hover:text-slate-900 hover:underline"
                >
                  {r}
                  <ExternalLink
                    className="h-3 w-3 flex-shrink-0 text-slate-400 transition-colors group-hover:text-slate-900"
                    aria-hidden="true"
                  />
                </a>
              ))}
              <a
                href={roleSearchUrl("peran dalam tim pengembangan perangkat lunak")}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-1 flex items-center gap-1.5 text-[11px] italic text-slate-600 underline-offset-2 transition-colors hover:text-slate-900 hover:underline"
              >
                Peran lainnya...
                <ExternalLink
                  className="h-3 w-3 flex-shrink-0 text-slate-400 transition-colors group-hover:text-slate-900"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-slate-100 pt-6 text-xs text-center text-slate-600 font-mono">
          <p>
            © 2026 SDLCraft. Bersama memahami cara membangun aplikasi yang
            berkualitas.
          </p>
        </div>
      </div>
    </footer>
  );
}

const ONBOARDING_STORAGE_KEY = "sdlc_onboarding_done";

function loadLearnedPhases(): Set<string> {
  try {
    const saved = getItem("sdlc_learned_phases");
    if (!saved) return new Set();
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return new Set();
    const validIds = new Set(sdlcPhases.map((phase) => phase.id));
    return new Set(
      parsed.filter(
        (id): id is string =>
          typeof id === "string" && validIds.has(id as (typeof sdlcPhases)[number]["id"]),
      ),
    );
  } catch {
    return new Set();
  }
}

function persistLearnedPhases(next: Set<string>): void {
  try {
    setItem("sdlc_learned_phases", JSON.stringify(Array.from(next)));
  } catch {
    // Abaikan error penyimpanan.
  }
}

function loadModelSimulationDone(): boolean {
  try {
    return getItem(STORAGE_KEYS.MODEL_SIMULATION) === "true";
  } catch {
    return false;
  }
}

function MainContent() {
  const [focusedPhaseId, setFocusedPhaseId] = useState<string | null>(null);
  const [learnedPhases, setLearnedPhases] = useState<Set<string>>(loadLearnedPhases);
  const [learnedAnnouncement, setLearnedAnnouncement] = useState("");
  const [modelSimulationDone, setModelSimulationDone] = useState<boolean>(
    loadModelSimulationDone,
  );
  const [onboardingOpen, setOnboardingOpen] = useState(
    () => getItem(ONBOARDING_STORAGE_KEY) !== "true",
  );

  const learnedCount = learnedPhases.size;
  const totalPhases = sdlcPhases.length;
  const progressPct = Math.round((learnedCount / totalPhases) * 100);

  const scrollToSection = useCallback((id: NavSection) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleToggleLearned = useCallback(
    (phaseId: string) => {
      const phase = sdlcPhases.find((item) => item.id === phaseId);
      const wasLearned = learnedPhases.has(phaseId);
      const next = new Set(learnedPhases);

      if (wasLearned) {
        next.delete(phaseId);
      } else {
        next.add(phaseId);
      }

      setLearnedPhases(next);
      persistLearnedPhases(next);

      const phaseLabel = `Fase ${phase?.number ?? ""} ${phase?.name ?? ""}`.trim();
      setLearnedAnnouncement(
        wasLearned
          ? `Tanda paham ${phaseLabel} dibatalkan. Total ${next.size} dari ${totalPhases} fase.`
          : `${phaseLabel} ditandai paham. Total ${next.size} dari ${totalPhases} fase.`,
      );
    },
    [learnedPhases, totalPhases],
  );

  const handleFocusPhase = useCallback(
    (phaseId: string) => {
      if (phaseId === "Model Selection") {
        // "Model Selection" bukan fase roadmap; arahkan ke komparasi model.
        scrollToSection("comparison");
        return;
      }
      if (phaseId === "Roles & Collaboration") {
        // "Roles & Collaboration" bukan fase tunggal; arahkan ke Roadmap.
        setFocusedPhaseId("planning");
        return;
      }
      setFocusedPhaseId(phaseId);
    },
    [scrollToSection],
  );

  const handleFocusHandled = useCallback(() => setFocusedPhaseId(null), []);

  const handleOpenOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const [progressManagerOpen, setProgressManagerOpen] = useState(false);
  const handleOpenProgressManager = useCallback(
    () => setProgressManagerOpen(true),
    [],
  );

  // Setelah impor progres, muat ulang state dari localStorage agar UI langsung
  // mencerminkan data baru tanpa perlu refresh halaman.
  const handleProgressImported = useCallback(() => {
    setLearnedPhases(loadLearnedPhases());
    setModelSimulationDone(loadModelSimulationDone());
    setLearnedAnnouncement("Progres berhasil diimpor dan diterapkan.");
  }, []);

  // Sinkronisasi status simulasi model saat ModelComparison mem-dispatch event
  // (diakses dari tab yang sama).
  useEffect(() => {
    const handler = () => setModelSimulationDone(true);
    window.addEventListener("sdlc_model_simulation_accessed", handler);
    return () =>
      window.removeEventListener(
        "sdlc_model_simulation_accessed",
        handler,
      );
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased">
      <Navbar
        learnedCount={learnedCount}
        totalPhases={totalPhases}
        progressPct={progressPct}
        onOpenOnboarding={handleOpenOnboarding}
      />
      <OnboardingModal open={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
      <ProgressManagerModal
        open={progressManagerOpen}
        onClose={() => setProgressManagerOpen(false)}
        onImported={handleProgressImported}
      />
      <main>
        <HeroSection />
        <ErrorBoundary sectionName="Roadmap">
          <SdlcRoadmap
            focusedPhaseId={focusedPhaseId}
            onFocusHandled={handleFocusHandled}
            learnedPhases={learnedPhases}
            onToggleLearned={handleToggleLearned}
            learnedAnnouncement={learnedAnnouncement}
            modelSimulationDone={modelSimulationDone}
          />
        </ErrorBoundary>
        <Suspense fallback={<SectionFallback label="Waterfall vs Agile" />}>
          <ErrorBoundary sectionName="Model Comparison">
            <ModelComparison />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionFallback label="Kuis Studi Kasus" />}>
          <ErrorBoundary sectionName="Quiz">
            <QuizSection onFocusPhase={handleFocusPhase} learnedPhases={learnedPhases} />
          </ErrorBoundary>
        </Suspense>
      </main>
      <Footer
        onOpenOnboarding={handleOpenOnboarding}
        onOpenProgressManager={handleOpenProgressManager}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <AudioProvider>
            <MainContent />
          </AudioProvider>
        </MotionConfig>
      </LazyMotion>
    </ErrorBoundary>
  );
}
