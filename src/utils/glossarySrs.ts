/**
 * Logika penjadwalan Spaced Repetition (SRS) untuk flashcard glosarium
 * (REQ-GLS-01). Semua perhitungan waktu bersifat murni dan menerima `now`
 * eksplisit sehingga mudah diuji secara deterministik.
 *
 * Skema penjadwalan:
 * - "Ulangi" (again): kartu diulang 10 menit lagi, repetisi direset, ease turun.
 * - "Ragu" (hard): interval 1 hari lalu tumbuh 1,5x; ease turun perlahan.
 * - "Sudah Hafal" (good): 1 hari -> 3 hari -> interval * ease; ease naik.
 */
import { getItem, setItem, STORAGE_KEYS } from "./progressStorage";

export type SrsRating = "again" | "hard" | "good";

export const SRS_RELEARN_MS = 10 * 60 * 1000;
export const SRS_DAY_MS = 24 * 60 * 60 * 1000;

const MIN_EASE = 1.3;
const MAX_EASE = 3;
const INITIAL_EASE = 2.5;

export interface SrsCard {
  term: string;
  /** Jumlah rating positif berturut-turut (direset oleh "Ulangi"). */
  repetitions: number;
  /** Interval terakhir dalam hari (0 untuk kartu baru / relearn). */
  intervalDays: number;
  ease: number;
  /** Epoch ms kapan kartu kembali muncul. */
  dueAt: number;
  /** Berapa kali kartu gagal ("Ulangi"). */
  lapses: number;
  /** Epoch ms review terakhir, atau null untuk kartu baru. */
  lastReviewedAt: number | null;
}

export type SrsDeck = Record<string, SrsCard>;

export interface SrsStats {
  total: number;
  due: number;
  mastered: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function normalizeSrsTerm(term: string): string {
  return term.trim().toLowerCase();
}

/** Buat kartu baru yang langsung jatuh tempo. */
export function createSrsCard(term: string, now: number = Date.now()): SrsCard {
  return {
    term: term.trim(),
    repetitions: 0,
    intervalDays: 0,
    ease: INITIAL_EASE,
    dueAt: now,
    lapses: 0,
    lastReviewedAt: null,
  };
}

/**
 * Hitung kartu berikutnya setelah satu rating diberikan.
 * Fungsi murni: tidak menyentuh storage maupun jam sistem.
 */
export function scheduleSrsCard(
  card: SrsCard,
  rating: SrsRating,
  now: number = Date.now(),
): SrsCard {
  const base: SrsCard = { ...card, lastReviewedAt: now };

  if (rating === "again") {
    return {
      ...base,
      repetitions: 0,
      intervalDays: 0,
      ease: round2(clamp(card.ease - 0.2, MIN_EASE, MAX_EASE)),
      dueAt: now + SRS_RELEARN_MS,
      lapses: card.lapses + 1,
    };
  }

  if (rating === "hard") {
    const intervalDays =
      card.repetitions === 0
        ? 1
        : Math.max(1, Math.round((card.intervalDays || 1) * 1.5));
    return {
      ...base,
      repetitions: card.repetitions + 1,
      intervalDays,
      ease: round2(clamp(card.ease - 0.15, MIN_EASE, MAX_EASE)),
      dueAt: now + intervalDays * SRS_DAY_MS,
    };
  }

  // rating === "good"
  let intervalDays: number;
  if (card.repetitions === 0) {
    intervalDays = 1;
  } else if (card.repetitions === 1) {
    intervalDays = 3;
  } else {
    intervalDays = Math.max(
      1,
      Math.round((card.intervalDays || 1) * card.ease),
    );
  }

  return {
    ...base,
    repetitions: card.repetitions + 1,
    intervalDays,
    ease: round2(clamp(card.ease + 0.1, MIN_EASE, MAX_EASE)),
    dueAt: now + intervalDays * SRS_DAY_MS,
  };
}

function sanitizeSrsCard(value: unknown): SrsCard | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const term = typeof raw.term === "string" ? raw.term.trim() : "";
  if (!term) return null;

  const finite = (input: unknown, fallback: number): number =>
    typeof input === "number" && Number.isFinite(input) ? input : fallback;

  return {
    term,
    repetitions: Math.max(0, Math.floor(finite(raw.repetitions, 0))),
    intervalDays: Math.max(0, finite(raw.intervalDays, 0)),
    ease: clamp(finite(raw.ease, INITIAL_EASE), MIN_EASE, MAX_EASE),
    dueAt: finite(raw.dueAt, Date.now()),
    lapses: Math.max(0, Math.floor(finite(raw.lapses, 0))),
    lastReviewedAt:
      typeof raw.lastReviewedAt === "number" &&
      Number.isFinite(raw.lastReviewedAt)
        ? raw.lastReviewedAt
        : null,
  };
}

/** Baca deck SRS dari storage dengan sanitasi bentuk data. */
export function loadGlossaryDeck(): SrsDeck {
  const raw = getItem(STORAGE_KEYS.GLOSSARY_SRS);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const deck: SrsDeck = {};
    for (const value of Object.values(parsed as Record<string, unknown>)) {
      const card = sanitizeSrsCard(value);
      if (card) deck[normalizeSrsTerm(card.term)] = card;
    }
    return deck;
  } catch {
    return {};
  }
}

export function saveGlossaryDeck(deck: SrsDeck): void {
  try {
    setItem(STORAGE_KEYS.GLOSSARY_SRS, JSON.stringify(deck));
  } catch {
    // Abaikan kegagalan penyimpanan; sesi tetap berjalan dari state memori.
  }
}

/**
 * Pastikan setiap istilah memiliki kartu. Kartu baru dibuat jatuh tempo
 * sekarang, sedangkan kartu lama dipertahankan.
 */
export function ensureDeckForTerms(
  terms: string[],
  now: number = Date.now(),
  deck: SrsDeck = loadGlossaryDeck(),
): SrsDeck {
  let changed = false;
  const next: SrsDeck = { ...deck };

  for (const term of terms) {
    const key = normalizeSrsTerm(term);
    if (!key || next[key]) continue;
    next[key] = createSrsCard(term, now);
    changed = true;
  }

  if (changed) saveGlossaryDeck(next);
  return next;
}

/** Kartu yang sudah jatuh tempo, diurutkan paling lama jatuh tempo lebih dulu. */
export function getDueSrsCards(
  deck: SrsDeck,
  now: number = Date.now(),
): SrsCard[] {
  return Object.values(deck)
    .filter((card) => card.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt || a.term.localeCompare(b.term));
}

/** Seluruh kartu diurutkan berdasarkan jatuh tempo (paling dekat lebih dulu). */
export function getOrderedSrsCards(deck: SrsDeck): SrsCard[] {
  return Object.values(deck).sort(
    (a, b) => a.dueAt - b.dueAt || a.term.localeCompare(b.term),
  );
}

export function getSrsStats(deck: SrsDeck, now: number = Date.now()): SrsStats {
  const cards = Object.values(deck);
  return {
    total: cards.length,
    due: cards.filter((card) => card.dueAt <= now).length,
    mastered: cards.filter((card) => card.repetitions >= 2).length,
  };
}

/**
 * Beri rating pada satu istilah, simpan deck terbaru, lalu kembalikan deck.
 * Kartu dibuat otomatis bila istilah belum ada di deck.
 */
export function rateGlossaryCard(
  term: string,
  rating: SrsRating,
  now: number = Date.now(),
): SrsDeck {
  const key = normalizeSrsTerm(term);
  if (!key) return loadGlossaryDeck();

  const deck = loadGlossaryDeck();
  const card = deck[key] ?? createSrsCard(term, now);
  deck[key] = scheduleSrsCard(card, rating, now);
  saveGlossaryDeck(deck);
  return deck;
}
