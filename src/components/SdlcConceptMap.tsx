import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Code2,
  HelpCircle,
  MousePointerClick,
  MoveDown,
  Palette,
  Rocket,
  RotateCcw,
  Search,
  TestTube2,
  Wrench,
} from "lucide-react";
import {
  sdlcPhases,
  type SdlcPhase,
  type SdlcPhaseId,
} from "../data/sdlcData";

const iconMap: Record<string, React.ElementType> = {
  ClipboardList,
  Search,
  Palette,
  Code2,
  TestTube2,
  Rocket,
  Wrench,
};

/** Penjelasan satu kalimat per fase dengan bahasa sehari-hari. */
const beginnerSummary: Record<SdlcPhaseId, string> = {
  planning:
    "Menentukan tujuan proyek, kebutuhan awal, dan apakah proyek layak dijalankan.",
  analysis:
    "Menggali kebutuhan pengguna dan menuliskannya secara rinci agar tidak salah arah.",
  design:
    "Merancang tampilan, data, dan cara kerja sistem sebelum mulai menulis kode.",
  development: "Membangun aplikasi dengan menulis kode sesuai rancangan.",
  testing:
    "Menguji aplikasi untuk memastikan semuanya berjalan sesuai kebutuhan.",
  deployment:
    "Merilis aplikasi ke pengguna dan memastikan layanan siap dipakai.",
  maintenance:
    "Menjaga aplikasi tetap sehat, memperbaiki masalah, dan menampung masukan pengguna.",
};

const HOW_TO_READ_STEPS = [
  "Setiap kotak mewakili satu fase pekerjaan.",
  "Tanda panah menunjukkan hasil kerja yang diteruskan ke fase berikutnya.",
  "Klik kotak fase untuk membaca penjelasan lengkapnya.",
];

const GENERIC_TOKENS = new Set([
  "dan",
  "dari",
  "fase",
  "document",
  "dokumen",
  "the",
  "and",
  "of",
  "for",
  "ke",
  "di",
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !GENERIC_TOKENS.has(token));
}

interface ArtifactLink {
  output: string;
  input: string;
}

/**
 * Cari pasangan artefak output -> input dengan kemiripan token tertinggi.
 * Jika tidak ada yang cocok, gunakan artefak pertama sebagai representasi.
 */
function deriveArtifactLink(from: SdlcPhase, to: SdlcPhase): ArtifactLink {
  let best: ArtifactLink = {
    output: from.artifacts.outputs[0] ?? "-",
    input: to.artifacts.inputs[0] ?? "-",
  };
  let bestScore = 0;

  for (const output of from.artifacts.outputs) {
    const outputTokens = new Set(tokenize(output));
    for (const input of to.artifacts.inputs) {
      const score = tokenize(input).filter((token) =>
        outputTokens.has(token),
      ).length;
      if (score > bestScore) {
        bestScore = score;
        best = { output, input };
      }
    }
  }

  return best;
}

interface SdlcConceptMapProps {
  onSelectPhase: (phaseId: SdlcPhaseId) => void;
  allLearned: boolean;
  headingId?: string;
}

/**
 * Concept Map antar-fase (REQ-CNT-04): memperlihatkan aliran Output Artefak
 * fase N menjadi Input Dokumen fase N+1 serta feedback loop Maintenance ke
 * Planning/Analysis. Setiap node membuka DetailPanel fase terkait.
 *
 * Dirancang ramah pemula: ada panduan membaca, ringkasan bahasa sehari-hari,
 * label artefak yang jelas, dan penjelasan siklus tanpa istilah teknis berat.
 */
export default function SdlcConceptMap({
  onSelectPhase,
  allLearned,
  headingId = "concept-map-heading",
}: SdlcConceptMapProps) {
  return (
    <section aria-labelledby={headingId} className="w-full">
      {allLearned && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border-2 border-emerald-900 bg-emerald-50 p-3">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <p className="text-xs font-bold leading-relaxed text-emerald-900">
            Hebat, 7/7 fase sudah kamu pahami! Sekarang lihat gambaran besarnya:
            bagaimana hasil setiap fase menjadi bekal untuk fase berikutnya.
          </p>
        </div>
      )}

      {/* Panduan membaca untuk pemula */}
      <div className="mb-4 rounded-2xl border-2 border-slate-900 bg-brand-yellow/20 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-slate-900 bg-white">
            <BookOpen className="h-4 w-4 text-slate-900" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Cara membaca peta ini
            </h4>
            <p className="text-[11px] font-medium leading-relaxed text-slate-700">
              Bayangkan proyek seperti estafet: hasil kerja satu fase menjadi
              bekal fase berikutnya.
            </p>
          </div>
        </div>
        <ol className="mt-3 grid gap-2 sm:grid-cols-3">
          {HOW_TO_READ_STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-2 rounded-lg border-2 border-slate-200 bg-white p-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 border-slate-900 bg-brand-yellow text-[10px] font-black text-slate-900">
                {index + 1}
              </span>
              <span className="text-[11px] font-medium leading-relaxed text-slate-700">
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <ol className="space-y-0">
        {sdlcPhases.map((phase, index) => {
          const Icon: React.ElementType = iconMap[phase.icon] || HelpCircle;
          const colors = phase.theme;
          const nextPhase = sdlcPhases[index + 1];
          const link = nextPhase
            ? deriveArtifactLink(phase, nextPhase)
            : null;

          return (
            <li key={phase.id}>
              <button
                type="button"
                onClick={() => onSelectPhase(phase.id)}
                aria-label={`Buka detail fase ${phase.number}: ${phase.name}`}
                className={`group flex min-h-[44px] w-full items-start gap-3 rounded-2xl border-2 ${colors.border} ${colors.bg} p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-neo-sm`}
              >
                <span
                  className={`mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 ${colors.solid} text-xs font-black text-white`}
                >
                  {phase.number}
                </span>
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border-2 border-slate-900 bg-white">
                  <Icon
                    className={`h-4 w-4 ${colors.accent}`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-black leading-tight text-slate-900">
                      {phase.name}
                    </span>
                    <span className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-600">
                      Fase {phase.number}
                    </span>
                  </span>
                  <span className="mt-1 block text-[11px] font-medium leading-relaxed text-slate-700">
                    {beginnerSummary[phase.id]}
                  </span>
                  <span className="mt-1.5 inline-flex max-w-full items-center gap-1 rounded-md bg-white/80 px-1.5 py-1 text-[10px] font-medium text-slate-700">
                    <span className="font-black uppercase tracking-wide text-slate-500">
                      Hasil utama:
                    </span>
                    <span className="truncate">{phase.artifacts.outputs[0]}</span>
                  </span>
                </span>
                <span className="mt-0.5 hidden flex-shrink-0 items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-500 sm:flex">
                  Detail
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <ChevronRight
                  className="mt-2 h-3.5 w-3.5 flex-shrink-0 text-slate-500 sm:hidden"
                  aria-hidden="true"
                />
              </button>

              {link && nextPhase && (
                <div className="flex gap-2 py-2 pl-7">
                  <div
                    className="w-0.5 flex-shrink-0 rounded-full bg-slate-300"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 rounded-xl border border-dashed border-slate-300 bg-white p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      <MoveDown className="h-3 w-3" aria-hidden="true" />
                      Diteruskan ke fase berikutnya
                    </p>
                    <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                      <div className="rounded-md bg-slate-50 px-2 py-1.5">
                        <p className="text-[9px] font-black uppercase tracking-wide text-slate-500">
                          Hasil {phase.name}
                        </p>
                        <p className="text-[11px] font-semibold leading-snug text-slate-800">
                          {link.output}
                        </p>
                      </div>
                      <div className="rounded-md bg-slate-50 px-2 py-1.5">
                        <p className="text-[9px] font-black uppercase tracking-wide text-slate-500">
                          Jadi bahan {nextPhase.name}
                        </p>
                        <p className="text-[11px] font-semibold leading-snug text-slate-800">
                          {link.input}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Feedback loop Maintenance -> Planning / Analysis */}
      <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-900 bg-brand-yellow/20 p-4">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border-2 border-slate-900 bg-white">
            <RotateCcw className="h-4 w-4 text-slate-900" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-black leading-tight text-slate-900">
              Siklusnya tidak berhenti di Maintenance
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Setelah aplikasi dipakai, pengguna bisa menemukan masalah atau
              meminta fitur baru. Masukan itu menjadi bahan untuk merencanakan
              perbaikan di fase Planning dan Analysis. Inilah yang membuat
              pengembangan produk terus berputar.
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectPhase("maintenance")}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-[11px] font-black text-slate-900 transition-colors hover:bg-slate-50"
          >
            Masalah & masukan pengguna
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSelectPhase("planning")}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border-2 border-slate-900 bg-brand-yellow px-3 py-2 text-[11px] font-black text-slate-900 transition-colors hover:shadow-neo-sm"
          >
            Planning
          </button>
          <button
            type="button"
            onClick={() => onSelectPhase("analysis")}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-[11px] font-black text-slate-900 transition-colors hover:bg-slate-50"
          >
            Analysis
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-slate-600">
          <MousePointerClick className="h-3 w-3" aria-hidden="true" />
          Klik salah satu fase di atas untuk melihat detailnya.
        </p>
      </div>

      <p className="mt-4 rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-center text-[11px] font-medium leading-relaxed text-slate-700">
        Intinya: hasil kerja satu fase menjadi bekal fase berikutnya, dan
        masukan dari pengguna membuat siklus terus berulang.
      </p>
    </section>
  );
}
