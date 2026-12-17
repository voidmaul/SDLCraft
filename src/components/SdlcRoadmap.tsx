import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { m, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  Search,
  Palette,
  Code2,
  TestTube2,
  Rocket,
  Wrench,
  ChevronRight,
  ChevronDown,
  FileText,
  Users,
  BookOpen,
  X,
  ArrowRight,
  CheckCircle2,
  Trophy,
  HelpCircle,
  Target,
  Lightbulb,
  Lock,
  Network,
  Sparkles,
} from "lucide-react";
import {
  sdlcPhases,
  type SdlcPhase,
  type SdlcPhaseId,
} from "../data/sdlcData";
import SdlcConceptMap from "./SdlcConceptMap";
import GlossaryText from "./GlossaryText";
import { useAudio } from "../hooks/useAudio";
import {
  getItem,
  setItem,
  getSessionItem,
  setSessionItem,
  STORAGE_KEYS,
} from "../utils/progressStorage";
import {
  isPracticeDraftValid,
  computePracticeAccuracy,
  getAccuracyCategory,
  type PracticeAccuracyResult,
} from "../utils/practiceValidator";

const iconMap: Record<string, React.ElementType> = {
  ClipboardList,
  Search,
  Palette,
  Code2,
  TestTube2,
  Rocket,
  Wrench,
};

// Glossary Lab dimuat lazy agar bundle awal tetap ringan dan baru diunduh
// ketika pengguna membukanya dari roadmap.
const GlossaryLab = lazy(() => import("./GlossaryLab"));

interface PhaseCardProps {
  phase: SdlcPhase;
  index: number;
  isSelected: boolean;
  isLearned: boolean;
  onClick: () => void;
}

function PhaseCard({
  phase,
  index,
  isSelected,
  isLearned,
  onClick,
}: PhaseCardProps) {
  // Fallback agar tidak render crash jika ikon belum terdaftar di iconMap
  const Icon: React.ElementType = iconMap[phase.icon] || HelpCircle;
  const colors = phase.theme;

  return (
    <m.button
      type="button"
      id={`phase-card-${phase.id}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      whileHover={{ y: -4 }}
      whileTap={{ y: 1 }}
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Fase ${phase.number}: ${phase.name}${isLearned ? " (sudah dipahami)" : ""}`}
      className={`relative flex flex-col items-center gap-2 p-2 sm:p-3 rounded-2xl border-2 cursor-pointer transition-all duration-150 w-full min-h-[44px]
        ${
          isSelected
            ? `${colors.bg} ${colors.border} shadow-neo`
            : "bg-white border-slate-200 hover:border-slate-900 hover:shadow-neo-sm"
        }`}
    >
      {/* Number tag */}
      <span
        className={`absolute -top-3 -left-3 w-6 h-6 rounded-lg text-[10px] font-black flex items-center justify-center border-2 border-brand-dark
          ${isSelected ? colors.tag : "bg-brand-dark text-brand-yellow"}`}
      >
        {phase.number}
      </span>

      {/* Learned check */}
      {isLearned && (
        <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-700 border-2 border-white flex items-center justify-center shadow-sm">
          <CheckCircle2 className="w-3 h-3 text-white" strokeWidth={3} />
        </span>
      )}

      <div
        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border-2
          ${isSelected ? "bg-white border-current" : "bg-slate-100 border-slate-200"}`}
      >
        <Icon
          className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? colors.accent : "text-slate-600"}`}
          strokeWidth={2}
        />
      </div>

      <div className="text-center">
        <p className="text-[10px] sm:text-xs font-black text-slate-900 leading-tight">
          {phase.name}
        </p>
        <p
          className={`text-[11px] sm:text-xs font-semibold mt-0.5 ${isSelected ? colors.accent : "text-slate-600"}`}
        >
          Fase {phase.number}
        </p>
      </div>
    </m.button>
  );
}

type DetailTab = "overview" | "roles" | "artifacts" | "casestudy" | "practice";

interface DetailPanelProps {
  phase: SdlcPhase;
  isLearned: boolean;
  nextPhase?: SdlcPhase;
  onClose: () => void;
  onToggleLearned: (phaseId: string) => void;
  onNextPhase?: () => void;
}

function DetailPanel({
  phase,
  isLearned,
  nextPhase,
  onClose,
  onToggleLearned,
  onNextPhase,
}: DetailPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  // Inisialisasi langsung dari storage (bukan lewat effect) agar nilai tersimpan
  // tidak sempat tertimpa nilai awal kosong saat panel fase di-mount ulang.
  const [showPracticeAnswer, setShowPracticeAnswer] = useState(() => {
    try {
      const raw =
        getSessionItem("sdlc_practice_ui_state") ?? getItem("sdlc_practice_ui_state");
      return raw ? Boolean(JSON.parse(raw)[phase.id]?.showPracticeAnswer) : false;
    } catch {
      return false;
    }
  });
  const [practiceDraft, setPracticeDraft] = useState(() => {
    try {
      const raw =
        getSessionItem(STORAGE_KEYS.PRACTICE_DRAFTS) ??
        getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
      return raw ? (JSON.parse(raw)[phase.id] ?? "") : "";
    } catch {
      return "";
    }
  });
  const [showFullStory, setShowFullStory] = useState(false);
  const [showWorkedExample, setShowWorkedExample] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  // Fallback agar tidak render crash jika ikon belum terdaftar di iconMap
  const Icon: React.ElementType = iconMap[phase.icon] || HelpCircle;
  const colors = phase.theme;

  const tabs = useMemo(
    () =>
      [
        { id: "overview", label: "Tujuan", icon: BookOpen },
        { id: "roles", label: "Peran & Tim", icon: Users },
        { id: "artifacts", label: "Artefak", icon: FileText },
        { id: "casestudy", label: "Studi Kasus", icon: Search },
        { id: "practice", label: "Latihan", icon: Target },
      ] as { id: DetailTab; label: string; icon: React.ElementType }[],
    [],
  );

  const tabLabelMap: Record<DetailTab, string> = {
    overview: "Tujuan",
    roles: "Peran & Tim",
    artifacts: "Artefak",
    casestudy: "Studi Kasus",
    practice: "Latihan",
  };

  const tablistRef = useRef<HTMLDivElement | null>(null);
  const [tablistMetrics, setTablistMetrics] = useState<{
    scrollable: boolean;
    scrollLeft: number;
    scrollWidth: number;
    clientWidth: number;
  }>({ scrollable: false, scrollLeft: 0, scrollWidth: 0, clientWidth: 0 });

  // Deteksi apakah daftar tab dapat digeser horizontal untuk petunjuk visual.
  useEffect(() => {
    const el = tablistRef.current;
    if (!el) return;
    const update = () => {
      setTablistMetrics({
        scrollable: el.scrollWidth > el.clientWidth,
        scrollLeft: el.scrollLeft,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, []);

  const scrollActiveTabIntoView = useCallback(() => {
    const index = tabs.findIndex((t) => t.id === activeTab);
    tabRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeTab, tabs]);

  useEffect(() => {
    scrollActiveTabIntoView();
  }, [scrollActiveTabIntoView]);

  // ── Persistensi catatan jawaban per fase ─────────────────────────────────
  // Nilai awal sudah dibaca dari storage di atas (lazy initializer), sehingga
  // effect penyimpanan di bawah tidak menimpa data tersimpan saat mount.
  // Simpan draft saat berubah; reset tampilan contoh jawaban jika draft tidak
  // lagi memenuhi syarat minimal (tombol terkunci kembali).
  useEffect(() => {
    const valid = isPracticeDraftValid(practiceDraft).isValid;
    if (!valid && showPracticeAnswer) {
      setShowPracticeAnswer(false);
    }
    try {
      const raw = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
      const drafts = raw ? JSON.parse(raw) : {};
      if (drafts[phase.id] !== practiceDraft) {
        setItem(
          STORAGE_KEYS.PRACTICE_DRAFTS,
          JSON.stringify({ ...drafts, [phase.id]: practiceDraft }),
        );
      }
    } catch {
      // Abaikan error penyimpanan.
    }
  }, [practiceDraft, phase.id, showPracticeAnswer]);

  // Simpan status terbukanya contoh jawaban per fase.
  useEffect(() => {
    try {
      const raw = getItem("sdlc_practice_ui_state");
      const ui = raw ? JSON.parse(raw) : {};
      if (ui[phase.id]?.showPracticeAnswer !== showPracticeAnswer) {
        const payload = JSON.stringify({
          ...ui,
          [phase.id]: { showPracticeAnswer },
        });
        setItem("sdlc_practice_ui_state", payload);
        setSessionItem("sdlc_practice_ui_state", payload);
      }
    } catch {
      // Abaikan error penyimpanan.
    }
  }, [showPracticeAnswer, phase.id]);

  // Tulis sinkron setiap perubahan agar tidak ada risiko kehilangan input
  // terakhir saat pengguna langsung berpindah fase.
  const updatePracticeDraft = (value: string) => {
    setPracticeDraft(value);
    try {
      const raw = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
      const drafts = raw ? JSON.parse(raw) : {};
      const payload = JSON.stringify({ ...drafts, [phase.id]: value });
      setItem(STORAGE_KEYS.PRACTICE_DRAFTS, payload);
      setSessionItem(STORAGE_KEYS.PRACTICE_DRAFTS, payload);
    } catch {
      // Abaikan error penyimpanan.
    }
  };

  // ── Validasi & akurasi latihan ───────────────────────────────────────────
  const validation = isPracticeDraftValid(practiceDraft);
  const isValid = validation.isValid;
  const accuracy: PracticeAccuracyResult | null = isValid
    ? computePracticeAccuracy(
        practiceDraft,
        phase.practice.expectedAnswer,
        phase.practice.requiredConcepts,
      )
    : null;

  const coveredText = accuracy
    ? accuracy.covered.length > 0
      ? accuracy.covered.join("; ")
      : "Belum ada konsep kunci yang terdeteksi."
    : "-";
  const missingText = accuracy
    ? accuracy.missing.length > 0
      ? accuracy.missing.join("; ")
      : "Semua konsep kunci sudah tercakup."
    : "-";

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    setActiveTab(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className={`mt-6 rounded-2xl border-2 ${colors.border} bg-white overflow-hidden shadow-neo`}
    >
      {/* Breadcrumb trail di atas DetailPanel */}
      <nav
        className="px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200"
        aria-label="Breadcrumb"
      >
        <ol className="flex flex-wrap items-center gap-1 text-[10px] sm:text-xs font-bold text-slate-500">
          <li>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("roadmap")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="text-brand-dark hover:underline hover:text-brand-dark transition-colors min-h-[44px] flex items-center"
            >
              Beranda
            </button>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(`phase-card-${phase.id}`)
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                    inline: "center",
                  })
              }
              className="text-slate-900 hover:underline transition-colors min-h-[44px] flex items-center"
            >
              Fase {phase.number}: {phase.name}
            </button>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span className="text-slate-600 min-h-[44px] flex items-center">
              {tabLabelMap[activeTab]}
            </span>
          </li>
        </ol>
      </nav>

      {/* Panel header */}
      <div
        className={`${colors.bg} border-b-2 ${colors.border} px-4 py-3 sm:px-5 sm:py-4`}
      >
        {/* Top row: icon + title + close */}
        <div className="flex items-start justify-between gap-2 mb-2 sm:mb-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border-2 ${colors.border} flex items-center justify-center flex-shrink-0`}
            >
              <Icon
                className={`w-4 h-4 sm:w-5 sm:h-5 ${colors.accent}`}
                strokeWidth={2}
              />
            </div>
            <div>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-md ${colors.tag} uppercase tracking-wider`}
              >
                FASE {phase.number}
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                {phase.name}
              </h3>
              <p className="text-xs text-slate-600 font-medium hidden sm:block">
                {phase.nameId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail fase"
            className="w-8 h-8 rounded-xl bg-white border-2 border-slate-200 hover:border-slate-900 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        {/* Bottom row: Tandai Paham toggle */}
        <div className="mt-2">
          <m.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ y: 1 }}
            onClick={() => onToggleLearned(phase.id)}
            aria-pressed={isLearned}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border-2 transition-all w-full sm:w-auto justify-center sm:justify-start min-h-[44px]
              ${
                isLearned
                  ? "bg-emerald-700 text-white border-emerald-900"
                  : "bg-brand-dark text-brand-yellow border-brand-dark hover:shadow-neo-yellow"
              }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            {isLearned ? "Batalkan Tandai Paham" : "Tandai Paham"}
          </m.button>
        </div>
      </div>

      {/* Tabs */}
      <div className="relative border-b-2 border-slate-200 bg-slate-50">
        <div
          ref={tablistRef}
          className="flex no-scrollbar overflow-x-auto bg-slate-50"
          role="tablist"
          aria-label="Detail Fase SDLC"
        >
          {tabs.map((tab, index) => {
            const TabIcon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`tabpanel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  setActiveTab(tab.id);
                  tabRefs.current[index]?.scrollIntoView({
                    behavior: "smooth",
                    inline: "center",
                    block: "nearest",
                  });
                }}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition-colors -mb-0.5 min-h-[44px]
                  ${
                    isSelected
                      ? `${colors.accent} border-current bg-white`
                      : "text-slate-600 border-transparent hover:text-slate-800 hover:bg-white/60"
                  }`}
              >
                <TabIcon className="w-3.5 h-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
        {tablistMetrics.scrollable && tablistMetrics.scrollLeft > 0 && (
          <div
            className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-slate-50 via-slate-50 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        )}
        {tablistMetrics.scrollable &&
          tablistMetrics.scrollLeft + tablistMetrics.clientWidth <
            tablistMetrics.scrollWidth && (
          <div
            className="absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-slate-50 via-slate-50 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <m.div
          key={activeTab}
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.18 }}
          className="p-4 sm:p-6"
        >
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div
                className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-4 shadow-neo-sm`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Lightbulb
                    className={`w-4 h-4 flex-shrink-0 ${colors.accent}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[11px] font-black ${colors.accent} uppercase tracking-wider`}
                  >
                    Bayangkan Seperti...
                  </span>
                </div>
                <p className="text-sm font-black text-slate-900 mb-1">
                  {phase.analogy.title}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {phase.analogy.scenario}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-700 mb-2 uppercase tracking-wider flex items-center gap-2">
                  <span
                    className={`w-1 h-4 rounded-full ${colors.solid} inline-block`}
                  />
                  Tujuan Utama (Objective)
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
                  <GlossaryText text={phase.objective} />
                </p>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-700 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <span
                    className={`w-1 h-4 rounded-full ${colors.solid} inline-block`}
                  />
                  Capaian Pembelajaran
                </h4>
                <ul className="space-y-2">
                  {phase.learningOutcomes.map((outcome, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700 bg-white rounded-lg px-3 py-2 border-2 border-slate-200"
                    >
                      <Target
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${colors.accent}`}
                        aria-hidden="true"
                      />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-700 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <span
                    className={`w-1 h-4 rounded-full ${colors.solid} inline-block`}
                  />
                  Aktivitas Kunci
                </h4>
                <ul className="space-y-2">
                  {phase.keyActivities.map((activity, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <ArrowRight
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${colors.accent}`}
                        aria-hidden="true"
                      />
                      {activity}
                    </li>
                  ))}
                </ul>
              </div>

              <details
                className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-4`}
              >
                <summary
                  className={`text-xs font-black ${colors.accent} uppercase tracking-wider cursor-pointer select-none`}
                >
                  Glosarium fase ini ({phase.glossary.length} istilah)
                </summary>
                <dl className="mt-3 space-y-2">
                  {phase.glossary.map((entry) => (
                    <div
                      key={entry.term}
                      className="bg-white rounded-lg px-3 py-2 border-2 border-slate-200"
                    >
                      <dt className="text-xs font-black text-slate-800">
                        {entry.term}
                      </dt>
                      <dd className="text-xs text-slate-600 leading-relaxed mt-0.5">
                        {entry.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
          )}

          {activeTab === "roles" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 font-medium italic mb-4">
                Peran profesional yang terlibat aktif di fase ini:
              </p>
              {phase.roles.map((role, i) => (
                <m.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-4`}
                >
                  <p className={`text-sm font-black ${colors.accent} mb-1`}>
                    {role.title}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {role.description}
                  </p>
                </m.div>
              ))}

              <div className="pt-2 space-y-4">
                <div className="rounded-xl border-2 border-slate-900 bg-white p-4 shadow-neo-sm">
                  <h4 className="text-xs font-black text-slate-900 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-700" aria-hidden="true" />
                    Kolaborasi & Serah-Terima Tim
                  </h4>
                  <ul className="space-y-2.5">
                    {phase.careerContext.handoffs.map((handoff, i) => (
                      <li
                        key={i}
                        className="rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 font-black text-xs text-slate-900 mb-1">
                          <span>{handoff.from}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>{handoff.to}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {handoff.deliverable}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <details className="rounded-xl border-2 border-slate-900 bg-brand-yellow/25 p-4">
                  <summary className="text-xs font-black text-slate-900 uppercase tracking-wider cursor-pointer select-none min-h-[28px] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-slate-800 flex-shrink-0" aria-hidden="true" />
                    Sorotan Wawancara Kerja
                  </summary>
                  <div className="mt-3 space-y-2.5">
                    <div className="rounded-lg border-2 border-slate-900 bg-white p-3">
                      <p className="text-[11px] font-black text-slate-600 uppercase tracking-wider mb-1">
                        Pertanyaan Umum
                      </p>
                      <p className="text-sm font-bold text-slate-900 leading-relaxed">
                        {phase.careerContext.interviewQuestion}
                      </p>
                    </div>
                    <div className="rounded-lg border-2 border-slate-200 bg-white p-3">
                      <p className="text-[11px] font-black text-slate-600 uppercase tracking-wider mb-1">
                        Panduan Inti Jawaban
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {phase.careerContext.interviewGuide}
                      </p>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          )}

          {activeTab === "artifacts" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <h4 className="text-xs font-black text-slate-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-sm bg-slate-400 inline-block" />
                    Input Dokumen
                  </h4>
                  <ul className="space-y-2">
                    {phase.artifacts.inputs.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border-2 border-slate-200"
                      >
                        <ChevronRight
                          className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-500"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4
                    className={`text-xs font-black ${colors.accent} mb-3 uppercase tracking-wider flex items-center gap-2`}
                  >
                    <span
                      className={`w-2 h-2 rounded-sm ${colors.solid} inline-block`}
                    />
                    Output Artefak
                  </h4>
                  <ul className="space-y-2">
                    {phase.artifacts.outputs.map((item, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-2 text-sm text-slate-700 ${colors.bg} rounded-lg px-3 py-2 border-2 ${colors.border}`}
                      >
                        <ChevronRight
                          className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${colors.accent}`}
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowWorkedExample((value) => !value)}
                  aria-expanded={showWorkedExample}
                  aria-controls={`worked-example-${phase.id}`}
                  className="flex w-full min-h-[44px] items-center justify-between gap-2 px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-900 text-xs font-black hover:shadow-neo-sm transition-all"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    {showWorkedExample
                      ? "Tutup Contoh Mini Artefak"
                      : "Lihat Contoh Mini Artefak"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${showWorkedExample ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={`worked-example-${phase.id}`}
                  hidden={!showWorkedExample}
                  className={`mt-3 rounded-xl border-2 ${colors.border} ${colors.bg} p-4 space-y-3`}
                >
                  <div>
                    <span className="inline-block text-[10px] font-black uppercase tracking-wider text-slate-900 bg-brand-yellow px-2 py-0.5 rounded-md border-2 border-slate-900 mb-1.5">
                      {phase.workedExample.artifactName}
                    </span>
                    <h5 className="text-sm font-black text-slate-900">
                      {phase.workedExample.title}
                    </h5>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {phase.workedExample.context}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {phase.workedExample.sections.map((section, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border-2 border-slate-200 bg-white p-3"
                      >
                        <p className="text-xs font-black text-slate-800 mb-1.5">
                          {section.heading}
                        </p>
                        {section.content && (
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            {section.content}
                          </p>
                        )}
                        {section.items && section.items.length > 0 && (
                          <ul className="space-y-1.5">
                            {section.items.map((item, itemIdx) => (
                              <li
                                key={itemIdx}
                                className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                              >
                                <ChevronRight
                                  className={`w-3.5 h-3.5 mt-1 flex-shrink-0 ${colors.accent}`}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "casestudy" && (
            <div className="space-y-4">
              <div
                className={`rounded-xl ${colors.bg} border-2 ${colors.border} p-5`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen
                      className={`w-4 h-4 ${colors.accent}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-xs font-black ${colors.accent} uppercase tracking-wider`}
                    >
                      Studi Kasus Ilustratif
                    </span>
                  </div>
                  {phase.caseStudy.domainTag && (
                    <span className="text-[10px] font-black text-slate-900 bg-brand-yellow px-2 py-0.5 rounded-md border-2 border-slate-900 shadow-neo-sm">
                      {phase.caseStudy.domainTag}
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1">
                  Proyek
                </p>
                <p className="text-sm font-black text-slate-900 mb-3">
                  {phase.caseStudy.projectName}
                </p>

                <div className="bg-white rounded-xl p-3 border-2 border-slate-200">
                  <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1">
                    Executive Summary
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {phase.caseStudy.executiveSummary}
                  </p>
                </div>

                <div className="mt-3 bg-white rounded-xl p-3 border-2 border-slate-200">
                  <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1">
                    Output Kunci
                  </p>
                  <p className="text-sm text-slate-700 font-semibold">
                    {phase.caseStudy.highlight}
                  </p>
                </div>

                {/* Visual Timeline Studi Kasus (REQ-CNT-03B) */}
                {phase.caseStudy.timeline && phase.caseStudy.timeline.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-3">
                      Timeline Proyek
                    </p>
                    <div className="flex flex-col md:flex-row gap-6 md:gap-4">
                      {phase.caseStudy.timeline.map((milestone, index) => (
                        <div
                          key={milestone.stage}
                          className="flex-1 px-2 flex flex-col items-center text-center"
                        >
                          <div className="w-8 h-8 rounded-full bg-brand-yellow border-2 border-slate-900 flex items-center justify-center flex-shrink-0 shadow-neo-sm mx-auto">
                            <span className="text-[10px] font-black text-brand-dark">
                              {index + 1}
                            </span>
                          </div>
                          <div className="mt-2 w-full">
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-wider mb-0.5">
                              {milestone.stage}
                            </p>
                            <p className="text-[10px] text-slate-500 font-bold mb-1.5">
                              {milestone.duration}
                            </p>
                            <p className="text-sm text-slate-700 leading-relaxed">
                              {milestone.milestone}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowFullStory((value) => !value)}
                  aria-expanded={showFullStory}
                  aria-controls={`case-story-${phase.id}`}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-900 text-xs font-black hover:shadow-neo-sm transition-all"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    {showFullStory ? "Ringkas Cerita" : "Baca Cerita Lengkap"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${showFullStory ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={`case-story-${phase.id}`}
                  hidden={!showFullStory}
                  className="mt-3 rounded-xl border-2 border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-2">
                    Cerita Lengkap
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    <GlossaryText text={phase.caseStudy.description} />
                  </p>
                </div>
              </div>

              <div className="rounded-xl border-2 border-slate-900 bg-white p-4 shadow-neo-sm">
                <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                  <Network className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  Bagaimana di Industri Lain?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {phase.caseStudy.crossIndustryNotes.map((note, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border-2 border-slate-200 bg-slate-50 p-3"
                    >
                      <p className="text-xs font-black text-slate-900 mb-1">
                        {note.sector}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {note.adaptation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "practice" && (
            <div className="space-y-4">
              <div
                className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-4`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb
                    className={`w-4 h-4 ${colors.accent}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs font-black ${colors.accent} uppercase tracking-wider`}
                  >
                    Latihan Aplikasi
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {phase.practice.prompt}
                </p>
              </div>

              <div>
                <label
                  htmlFor={`practice-draft-${phase.id}`}
                  className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Catatan Jawabanmu
                </label>
                <textarea
                  id={`practice-draft-${phase.id}`}
                  rows={3}
                  value={practiceDraft}
                  onChange={(event) => updatePracticeDraft(event.target.value)}
                  placeholder="Tuliskan poin jawaban atau langkah analisimu sebelum membandingkan dengan contoh jawaban..."
                  className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-600 focus:border-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors"
                />
                <p
                  id={`practice-draft-hint-${phase.id}`}
                  className="text-[10px] text-slate-500 font-bold mt-1.5"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {validation.hint}
                </p>
              </div>

              {/* Tombol contoh jawaban + badge akurasi (container rapi mobile) */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPracticeAnswer((value) => !value)}
                  disabled={!isValid}
                  aria-disabled={!isValid}
                  aria-expanded={showPracticeAnswer}
                  aria-controls={`practice-answer-${phase.id}`}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs font-black transition-all min-h-[44px]
                    ${
                      isValid
                        ? "border-slate-900 bg-white text-slate-800 hover:shadow-neo-sm cursor-pointer"
                        : "border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed"
                    }`}
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  {showPracticeAnswer
                    ? "Sembunyikan contoh jawaban"
                    : "Lihat contoh jawaban"}
                </button>
                {isValid && (
                  <span
                    id={`practice-accuracy-${phase.id}`}
                    className="text-xs font-black px-2.5 py-1 rounded-md border-2 bg-slate-50 border-slate-200 text-slate-700 whitespace-nowrap"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    Akurasi kesesuaian: {accuracy?.score}% ({getAccuracyCategory(
                      accuracy?.score ?? 0,
                    )})
                  </span>
                )}
              </div>

              {showPracticeAnswer && (
                <m.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  id={`practice-answer-${phase.id}`}
                  className="rounded-xl border-2 border-emerald-900 bg-emerald-50 p-4"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <p className="text-[11px] font-black text-emerald-700 uppercase tracking-wider mb-1">
                    Contoh jawaban
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed mb-3">
                    {phase.practice.expectedAnswer}
                  </p>
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-emerald-700 uppercase tracking-wider mb-0.5">
                      Cakupan Poin Kunci:{" "}
                      {accuracy ? accuracy.covered.length : 0} dari{" "}
                      {phase.practice.requiredConcepts.length} poin terdeteksi
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      <span className="font-bold">Tercakup:</span>{" "}
                      {coveredText}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      <span className="font-bold">Perlu ditambahkan:</span>{" "}
                      {missingText}
                    </p>
                    <p className="text-xs text-slate-600 italic pt-1">
                      Catatan: Evaluasi ini menggunakan pencocokan kata kunci otomatis; bandingkan logika jawabanmu dengan contoh jawaban resmi di atas.
                    </p>
                  </div>
                </m.div>
              )}

            </div>
          )}
        </m.div>
      </AnimatePresence>

      {/* Next phase navigation */}
      {nextPhase && onNextPhase && (
        <div className="border-t-2 border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold text-slate-600">
            Berikutnya:{" "}
            <span className="font-black text-slate-800">{nextPhase.name}</span>
          </p>
          <button
            type="button"
            onClick={onNextPhase}
            className="flex items-center gap-1.5 text-xs font-black px-3 py-2 rounded-xl bg-brand-dark text-brand-yellow border-2 border-brand-dark hover:shadow-neo-yellow transition-all min-h-[44px]"
          >
            Fase berikutnya
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </m.div>
  );
}

interface SdlcRoadmapProps {
  focusedPhaseId?: string | null;
  onFocusHandled?: () => void;
  learnedPhases: Set<string>;
  onToggleLearned: (phaseId: string) => void;
  learnedAnnouncement: string;
  modelSimulationDone?: boolean;
}

export default function SdlcRoadmap({
  focusedPhaseId,
  onFocusHandled,
  learnedPhases,
  onToggleLearned,
  learnedAnnouncement,
  modelSimulationDone = false,
}: SdlcRoadmapProps) {
  const { playChime, playPop } = useAudio();
  const [selectedPhase, setSelectedPhase] = useState<SdlcPhase | null>(null);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const roadmapRef = useRef<HTMLDivElement | null>(null);
  // Progressive hydration: render Fase 1-3 segera, Fase 4-7 ditunda hingga
  // masuk viewport agar render awal tetap ringan.
  const [heavyPhasesMounted, setHeavyPhasesMounted] = useState(false);
  // Panel Progress Siklus Keseluruhan dapat dibuka-tutup. Default terbuka di
  // desktop dan ringkas di mobile agar tidak memakan ruang layar kecil.
  const [showCycleProgress, setShowCycleProgress] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function")
      return true;
    return window.matchMedia("(min-width: 640px)").matches;
  });
  const [showConceptMap, setShowConceptMap] = useState(false);
  const [glossaryLabOpen, setGlossaryLabOpen] = useState(false);

  // Deep-link dari kuis: buka fase yang diminta dan gulir langsung ke panel detail.
  useEffect(() => {
    if (!focusedPhaseId) return;
    const phase = sdlcPhases.find((item) => item.id === focusedPhaseId);
    if (phase) {
      setSelectedPhase(phase);
      onFocusHandled?.();
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const timer = window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [focusedPhaseId, onFocusHandled]);

  // Progressive hydration: mounting Fase 4-7 saat area roadmap masuk viewport.
  useEffect(() => {
    const el = roadmapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHeavyPhasesMounted(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px 200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePhaseClick = (phase: SdlcPhase) => {
    setSelectedPhase((prev) => (prev?.id === phase.id ? null : phase));
    playChime();
  };

  const handleToggleLearnedWrapper = useCallback(
    (phaseId: string) => {
      const wasLearned = learnedPhases.has(phaseId);
      if (wasLearned) {
        playPop();
      } else {
        playChime();
      }
      onToggleLearned(phaseId);
    },
    [learnedPhases, onToggleLearned, playChime, playPop],
  );

  const handleNextPhase = () => {
    if (!selectedPhase) return;
    const index = sdlcPhases.findIndex(
      (phase) => phase.id === selectedPhase.id,
    );
    const next = sdlcPhases[index + 1];
    if (next) {
      setSelectedPhase(next);
      playChime();
    }
  };

  // Klik node pada Concept Map: buka DetailPanel fase terkait lalu gulir ke sana.
  const handleConceptPhaseSelect = useCallback(
    (phaseId: SdlcPhaseId) => {
      const phase = sdlcPhases.find((item) => item.id === phaseId);
      if (!phase) return;
      setSelectedPhase(phase);
      playChime();
      const reduce =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
      }, 80);
    },
    [playChime],
  );

  const closeGlossaryLab = useCallback(() => setGlossaryLabOpen(false), []);

  const selectedIndex = selectedPhase
    ? sdlcPhases.findIndex((phase) => phase.id === selectedPhase.id)
    : -1;
  const nextPhase =
    selectedIndex >= 0 ? sdlcPhases[selectedIndex + 1] : undefined;

  const learnedCount = learnedPhases.size;
  const progressPct = Math.round((learnedCount / sdlcPhases.length) * 100);
  const allLearned = learnedCount === sdlcPhases.length;

  // Status kuis untuk indikator Progress Siklus Keseluruhan.
  function quizStatus(): string {
    const raw = getItem(STORAGE_KEYS.BEST_SCORE);
    if (raw === null) return "Belum diikuti";
    const score = Number(raw);
    if (!Number.isFinite(score)) return "Belum diikuti";
    return score >= 70 ? "Lulus" : "Diikuti, belum lulus";
  }

  return (
    <section id="roadmap" className="py-14 sm:py-20 px-4 bg-slate-50" ref={roadmapRef}>
      <div className="max-w-6xl mx-auto">
        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {learnedAnnouncement}
        </p>

        {/* Progress Siklus Keseluruhan: bisa dibuka-tutup (collapsible) */}
        <div className="bg-white border-2 border-slate-900 rounded-2xl shadow-neo mb-8 sm:mb-12 overflow-hidden">
          <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Progress Siklus Keseluruhan
            </h3>
            <button
              type="button"
              onClick={() => setShowCycleProgress((value) => !value)}
              aria-expanded={showCycleProgress}
              aria-controls="cycle-progress-content"
              className="flex items-center gap-1 flex-shrink-0 rounded-lg border-2 border-slate-900 bg-white px-2.5 py-1.5 text-[10px] sm:text-[11px] font-black text-slate-900 hover:bg-brand-yellow transition-colors shadow-neo-sm min-h-[44px]"
            >
              {showCycleProgress ? "Ringkas" : "Lihat Progress"}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showCycleProgress ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
          <div
            id="cycle-progress-content"
            hidden={!showCycleProgress}
            className="px-4 pb-4 sm:px-5 sm:pb-5"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3 sm:p-4">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                  Fase Dipahami
                </p>
                <p className="text-sm sm:text-base font-black text-slate-900">
                  {learnedCount} / {sdlcPhases.length}
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3 sm:p-4">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                  Simulasi Model
                </p>
                <p className="text-sm sm:text-base font-black text-slate-900">
                  {modelSimulationDone ? "Sudah dicoba" : "Belum dicoba"}
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3 sm:p-4">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">
                  Kuis Kompetensi
                </p>
                <p className="text-sm sm:text-base font-black text-slate-900">
                  {quizStatus()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section header */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-8 sm:mb-12"
        >
          <div className="flex flex-col gap-5">
            <div>
              <span className="inline-block text-[10px] font-black tracking-widest uppercase text-brand-dark bg-brand-yellow px-3 py-1 rounded-lg border-2 border-brand-dark mb-3">
                Visualisasi Interaktif
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                7 Fase SDLC Pipeline
              </h2>
              <p className="text-slate-600 max-w-md text-sm mt-2 leading-relaxed">
                Klik setiap fase untuk menjelajahi tujuan, peran, artefak, dan
                studi kasus ilustratif. Tandai fase yang sudah kamu pahami.
              </p>
            </div>

            {/* Learning Tracker: compact horizontal on mobile */}
            <div className="bg-white border-2 border-slate-900 rounded-2xl p-3 sm:p-4 shadow-neo">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                  Progress Belajar
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-lg sm:text-3xl font-black text-slate-900">
                    {learnedCount}
                  </span>
                  <span className="text-xs text-slate-600 font-bold">
                    / {sdlcPhases.length}
                  </span>
                  <Trophy
                    className="w-4 h-4 text-amber-600"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div
                className="w-full bg-slate-200 rounded-full h-2 overflow-hidden border border-slate-300"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progress belajar fase SDLC"
              >
                <m.div
                  className="h-full bg-brand-yellow rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-1 font-mono">
                {progressPct}% dipelajari
              </p>
            </div>
          </div>
        </m.div>

        {/* Phase grid: 4 col on mobile, 7 col on lg */}
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-4 relative">
          {/* Fase 1-3 dirender segera (prioritas render awal) */}
          {sdlcPhases.slice(0, 3).map((phase, index) => (
            <PhaseCard
              key={phase.id}
              phase={phase}
              index={index}
              isSelected={selectedPhase?.id === phase.id}
              isLearned={learnedPhases.has(phase.id)}
              onClick={() => handlePhaseClick(phase)}
            />
          ))}
          {/* Fase 4-7 dirender bertahap setelah masuk viewport (progressive hydration) */}
          {heavyPhasesMounted &&
            sdlcPhases.slice(3).map((phase, index) => (
              <PhaseCard
                key={phase.id}
                phase={phase}
                index={index + 3}
                isSelected={selectedPhase?.id === phase.id}
                isLearned={learnedPhases.has(phase.id)}
                onClick={() => handlePhaseClick(phase)}
              />
            ))}
        </div>

        {/* Detail panel */}
        <div ref={detailPanelRef} className="scroll-mt-20">
          <AnimatePresence>
            {selectedPhase && (
              <DetailPanel
                key={selectedPhase.id}
                phase={selectedPhase}
                isLearned={learnedPhases.has(selectedPhase.id)}
                nextPhase={nextPhase}
                onClose={() => setSelectedPhase(null)}
                onToggleLearned={handleToggleLearnedWrapper}
                onNextPhase={handleNextPhase}
              />
            )}
          </AnimatePresence>
        </div>

        {!selectedPhase && (
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-sm text-slate-600 mt-5 font-mono"
          >
            ☝️ Klik fase di atas untuk membuka detail
          </m.p>
        )}

        {/* Concept Map antar-fase + akses Glossary Lab (REQ-CNT-04 & REQ-GLS-01) */}
        <div
          className={`mt-10 overflow-hidden rounded-2xl border-2 bg-white shadow-neo ${
            allLearned ? "border-emerald-900" : "border-slate-900"
          }`}
        >
          <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 shadow-neo-sm ${
                  allLearned ? "bg-emerald-100" : "bg-brand-yellow"
                }`}
              >
                <Network className="h-5 w-5 text-slate-900" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-black text-slate-900">
                    Peta Konsep Antar-Fase
                  </h3>
                  <span className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-600">
                    Ramah pemula
                  </span>
                  {allLearned && (
                    <span className="rounded-md border-2 border-emerald-900 bg-emerald-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-900">
                      Siap · 7/7
                    </span>
                  )}
                </div>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                  Lihat perjalanan proyek dari ide sampai dipakai dengan bahasa
                  sederhana. Ada panduan membaca dan penjelasan tiap fase.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowConceptMap((value) => !value)}
              aria-expanded={showConceptMap}
              aria-controls="concept-map-panel"
              className={`flex min-h-[44px] flex-shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-slate-900 px-3.5 py-2.5 text-xs font-black transition-all hover:shadow-neo-sm ${
                allLearned
                  ? "bg-brand-yellow text-slate-900"
                  : "bg-white text-slate-900 hover:bg-brand-yellow"
              }`}
            >
              {showConceptMap ? "Tutup Peta" : "Buka Peta Konsep"}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showConceptMap ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {allLearned && !showConceptMap && (
            <div className="flex items-start gap-2 border-t-2 border-emerald-900 bg-emerald-50 px-4 py-3 sm:px-5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <p className="text-xs font-bold leading-relaxed text-emerald-900">
                Kamu sudah memahami semua fase. Yuk lihat gambaran besarnya:
                bagaimana hasil tiap fase menjadi bekal fase berikutnya, dengan
                panduan yang mudah diikuti.
              </p>
            </div>
          )}

          <div id="concept-map-panel">
            <AnimatePresence initial={false}>
              {showConceptMap && (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="border-t-2 border-slate-200 p-4 sm:p-5">
                    <SdlcConceptMap
                      onSelectPhase={handleConceptPhaseSelect}
                      allLearned={allLearned}
                    />
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col gap-2 border-t-2 border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[11px] font-medium leading-relaxed text-slate-600">
              Uji pemahaman istilah dengan kuis kilat dan flashcard spaced
              repetition.
            </p>
            <button
              type="button"
              onClick={() => setGlossaryLabOpen(true)}
              className="flex min-h-[44px] flex-shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-xs font-black text-slate-900 transition-colors hover:bg-brand-yellow"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Buka Glossary Lab
            </button>
          </div>
        </div>

        {glossaryLabOpen && (
          <Suspense fallback={null}>
            <GlossaryLab onClose={closeGlossaryLab} />
          </Suspense>
        )}
      </div>
    </section>
  );
}
