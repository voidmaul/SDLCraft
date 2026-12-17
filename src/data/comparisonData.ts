import type { ElementType } from "react";
import {
  RefreshCw,
  Users,
  Clock,
  FileText,
  Zap,
  Shield,
  TrendingUp,
  Layers,
} from "lucide-react";

export interface WaterfallPhaseItem {
  name: string;
  color: string;
}

export const waterfallPhases: WaterfallPhaseItem[] = [
  { name: "Planning", color: "bg-violet-700 border-violet-900" },
  { name: "Analysis", color: "bg-sky-700 border-sky-900" },
  { name: "Design", color: "bg-cyan-700 border-cyan-900" },
  { name: "Development", color: "bg-emerald-700 border-emerald-900" },
  { name: "Testing", color: "bg-amber-700 border-amber-900" },
  { name: "Deployment", color: "bg-orange-700 border-orange-900" },
  { name: "Maintenance", color: "bg-rose-700 border-rose-900" },
];

export interface AgileSprintItem {
  name: string;
  color: string;
}

export const agileSprintCycle: AgileSprintItem[] = [
  { name: "Product\nBacklog", color: "bg-green-700 border-green-900" },
  { name: "Sprint\nPlanning", color: "bg-indigo-700 border-indigo-900" },
  { name: "Sprint\nExecution", color: "bg-emerald-700 border-emerald-900" },
  { name: "Daily\nScrum", color: "bg-blue-700 border-blue-900" },
  { name: "Sprint\nReview", color: "bg-cyan-700 border-cyan-900" },
  { name: "Sprint\nRetrospective", color: "bg-teal-700 border-teal-900" },
];

export interface ComparisonRow {
  criterion: string;
  icon: ElementType;
  waterfall: { text: string; positive: boolean };
  agile: { text: string; positive: boolean };
}

export const comparisonData: ComparisonRow[] = [
  {
    criterion: "Fleksibilitas Perubahan",
    icon: RefreshCw,
    waterfall: { text: "Sangat terbatas; perubahan mahal di fase lanjut", positive: false },
    agile: { text: "Tinggi; perubahan diakomodasi setiap sprint", positive: true },
  },
  {
    criterion: "Kejelasan Kebutuhan Awal",
    icon: FileText,
    waterfall: { text: "Harus lengkap & final; ideal untuk sistem stabil", positive: true },
    agile: { text: "Bisa berkembang; cocok saat kebutuhan belum jelas", positive: true },
  },
  {
    criterion: "Keterlibatan Klien",
    icon: Users,
    waterfall: { text: "Minim selama development; banyak di awal & akhir", positive: false },
    agile: { text: "Aktif setiap sprint review; feedback berkelanjutan", positive: true },
  },
  {
    criterion: "Waktu ke Produk Pertama",
    icon: Clock,
    waterfall: { text: "Lama; produk baru tersedia di akhir proyek", positive: false },
    agile: { text: "Cepat; ada hasil fungsional tiap 2–4 minggu", positive: true },
  },
  {
    criterion: "Dokumentasi",
    icon: Layers,
    waterfall: { text: "Sangat lengkap & terstruktur; ideal untuk audit", positive: true },
    agile: { text: "Just-in-time; dapat memenuhi audit bila DoD disepakati", positive: true },
  },
  {
    criterion: "Prediktabilitas Biaya",
    icon: TrendingUp,
    waterfall: { text: "Tinggi; scope, biaya, waktu terdefinisi di awal", positive: true },
    agile: { text: "Lebih sulit diprediksi; scope bisa berubah", positive: false },
  },
  {
    criterion: "Risiko Teknis",
    icon: Shield,
    waterfall: { text: "Tinggi; masalah baru terdeteksi di testing akhir", positive: false },
    agile: { text: "Rendah; risiko dideteksi lebih awal per sprint", positive: true },
  },
  {
    criterion: "Ukuran & Kompleksitas Tim",
    icon: Zap,
    waterfall: { text: "Cocok untuk tim besar dengan peran spesialis jelas", positive: true },
    agile: { text: "Optimal untuk tim mandiri beranggotakan 5 sampai 9 orang", positive: true },
  },
];

export const modelNotes: { waterfall: string; agile: string } = {
  waterfall:
    "Waterfall cocok ketika kebutuhan stabil, kontrak fixed, dan dokumentasi lengkap dibutuhkan sejak awal. Setiap fase ditutup dengan sign-off sebelum fase berikutnya dimulai.",
  agile:
    "Agile Scrum cocok ketika kebutuhan berkembang, klien aktif, dan tim kecil. Sprint 2–4 minggu menghasilkan increment; kepatuhan audit dijaga lewat Definition of Done dan dokumentasi yang disepakati.",
};

export interface MatcherQuestion {
  id: string;
  /** Label singkat kriteria untuk ringkasan kontribusi. */
  label: string;
  question: string;
  /** Bobot kriteria 1–3 terhadap keputusan model. */
  weight: number;
  options: { label: string; value: "waterfall" | "agile" }[];
}

export const matcherQuestions: MatcherQuestion[] = [
  {
    id: "requirements",
    label: "Stabilitas kebutuhan",
    question: "Seberapa jelas & stabil kebutuhan proyek?",
    weight: 3,
    options: [
      { label: "Sangat jelas & tidak akan berubah", value: "waterfall" },
      { label: "Masih berkembang & berpotensi berubah", value: "agile" },
    ],
  },
  {
    id: "timeline",
    label: "Kesiapan demo cepat",
    question: "Apakah klien butuh demo/prototype cepat?",
    weight: 2,
    options: [
      { label: "Ya, perlu hasil nyata dalam 1 atau 2 bulan", value: "agile" },
      { label: "Tidak, klien bisa menunggu produk final", value: "waterfall" },
    ],
  },
  {
    id: "client",
    label: "Keterlibatan klien",
    question: "Seberapa aktif klien bisa terlibat?",
    weight: 1,
    options: [
      { label: "Aktif, siap review setiap sprint", value: "agile" },
      { label: "Minim, hanya di awal dan akhir proyek", value: "waterfall" },
    ],
  },
  {
    id: "compliance",
    label: "Regulasi & dokumentasi",
    question: "Bagaimana pola perubahan dan kesiapan dokumentasi tim?",
    weight: 3,
    options: [
      { label: "Perubahan jarang & kontrak fixed dengan dokumentasi formal di awal", value: "waterfall" },
      { label: "Kebutuhan berubah & tim menjaga Definition of Done terdokumentasi", value: "agile" },
    ],
  },
  {
    id: "team",
    label: "Ukuran & pengalaman tim",
    question: "Bagaimana ukuran & pengalaman tim?",
    weight: 1,
    options: [
      { label: "Tim kecil (< 10 orang), siap self-organize", value: "agile" },
      { label: "Tim besar dengan peran spesialis tersegmentasi", value: "waterfall" },
    ],
  },
];

export interface MatcherContribution {
  id: string;
  label: string;
  choice: string;
  weight: number;
  supports: "waterfall" | "agile";
}

export interface ModelScoreResult {
  model: "waterfall" | "agile" | "hybrid";
  /** Bobot kriteria pendukung model terdepan / total bobot * 100. */
  score: number;
  /** |bobot waterfall - bobot agile| / total bobot (0–1). */
  margin: number;
  contributions: MatcherContribution[];
}

export function calculateModelScore(
  answers: Record<string, "waterfall" | "agile">
): ModelScoreResult {
  let waterfall = 0;
  let agile = 0;
  let totalWeight = 0;
  const contributions: MatcherContribution[] = [];

  // Iterasi bank pertanyaan (bukan Object.values) agar kunci asing diabaikan
  // dan bobot setiap kriteria selalu konsisten.
  for (const question of matcherQuestions) {
    totalWeight += question.weight;
    const answer = answers[question.id];
    if (answer !== "waterfall" && answer !== "agile") continue;

    const option = question.options.find((item) => item.value === answer);
    if (!option) continue;

    if (answer === "waterfall") waterfall += question.weight;
    else agile += question.weight;

    contributions.push({
      id: question.id,
      label: question.label,
      choice: option.label,
      weight: question.weight,
      supports: answer,
    });
  }

  const difference = Math.abs(waterfall - agile);
  const margin = totalWeight > 0 ? difference / totalWeight : 0;
  const support = Math.max(waterfall, agile);
  const score = totalWeight > 0 ? Math.round((support / totalWeight) * 100) : 0;

  const model: ModelScoreResult["model"] =
    margin < 0.2 ? "hybrid" : waterfall >= agile ? "waterfall" : "agile";

  return { model, score, margin, contributions };
}
