import { describe, it, expect, beforeEach } from "vitest";
import {
  createSrsCard,
  scheduleSrsCard,
  getDueSrsCards,
  getOrderedSrsCards,
  getSrsStats,
  ensureDeckForTerms,
  rateGlossaryCard,
  loadGlossaryDeck,
  saveGlossaryDeck,
  normalizeSrsTerm,
  SRS_DAY_MS,
  SRS_RELEARN_MS,
} from "./glossarySrs";
import { removeItem, STORAGE_KEYS } from "./progressStorage";

beforeEach(() => {
  removeItem(STORAGE_KEYS.GLOSSARY_SRS);
});

describe("glossarySrs - kartu & penjadwalan", () => {
  it("membuat kartu baru yang langsung jatuh tempo", () => {
    const now = 1_000_000;
    const card = createSrsCard("ROI", now);
    expect(card.term).toBe("ROI");
    expect(card.repetitions).toBe(0);
    expect(card.intervalDays).toBe(0);
    expect(card.dueAt).toBe(now);
    expect(card.ease).toBe(2.5);
  });

  it("rating Ulangi mengulang 10 menit lagi dan menambah lapses", () => {
    const now = 5_000_000;
    const card = createSrsCard("ROI", now);
    const next = scheduleSrsCard(card, "again", now);
    expect(next.repetitions).toBe(0);
    expect(next.intervalDays).toBe(0);
    expect(next.dueAt).toBe(now + SRS_RELEARN_MS);
    expect(next.lapses).toBe(1);
    expect(next.ease).toBeLessThan(card.ease);
    expect(next.lastReviewedAt).toBe(now);
  });

  it("rating Ragu memberi interval 1 hari lalu tumbuh 1,5x", () => {
    const now = 10_000_000;
    const first = scheduleSrsCard(createSrsCard("SRS", now), "hard", now);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    expect(first.dueAt).toBe(now + SRS_DAY_MS);
    expect(first.ease).toBe(2.35);

    const second = scheduleSrsCard(first, "hard", now);
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(2); // round(1 * 1.5)
    expect(second.dueAt).toBe(now + 2 * SRS_DAY_MS);
  });

  it("rating Sudah Hafal memakai progres 1 hari, 3 hari, lalu interval * ease", () => {
    const now = 20_000_000;
    const first = scheduleSrsCard(createSrsCard("UAT", now), "good", now);
    expect(first.intervalDays).toBe(1);
    expect(first.repetitions).toBe(1);
    expect(first.ease).toBe(2.6);
    expect(first.dueAt).toBe(now + SRS_DAY_MS);

    const second = scheduleSrsCard(first, "good", now);
    expect(second.intervalDays).toBe(3);
    expect(second.repetitions).toBe(2);
    expect(second.dueAt).toBe(now + 3 * SRS_DAY_MS);

    // repetitions 2 -> interval * ease = 3 * 2.7 = 8.1 -> 8 hari
    const third = scheduleSrsCard(second, "good", now);
    expect(third.repetitions).toBe(3);
    expect(third.intervalDays).toBe(8);
    expect(third.dueAt).toBe(now + 8 * SRS_DAY_MS);
  });

  it("membatasi ease pada rentang minimum dan maksimum", () => {
    const now = 0;
    let card = createSrsCard("X", now);
    for (let i = 0; i < 20; i += 1) {
      card = scheduleSrsCard(card, "again", now);
    }
    expect(card.ease).toBeGreaterThanOrEqual(1.3);

    let good = createSrsCard("Y", now);
    for (let i = 0; i < 20; i += 1) {
      good = scheduleSrsCard(good, "good", now);
    }
    expect(good.ease).toBeLessThanOrEqual(3);
  });
});

describe("glossarySrs - deck & storage", () => {
  it("ensureDeckForTerms membuat kartu untuk istilah baru dan menyimpannya", () => {
    const now = 100;
    const deck = ensureDeckForTerms(["ROI", "SRS", "roi"], now);
    expect(Object.keys(deck)).toHaveLength(2);
    expect(deck[normalizeSrsTerm("ROI")].dueAt).toBe(now);
    expect(loadGlossaryDeck()[normalizeSrsTerm("SRS")]).toBeDefined();
  });

  it("getDueSrsCards hanya mengembalikan kartu yang sudah jatuh tempo", () => {
    const now = 1_000_000;
    const deck = {
      a: { ...createSrsCard("A", now), dueAt: now - 10 },
      b: { ...createSrsCard("B", now), dueAt: now + 10 },
      c: { ...createSrsCard("C", now), dueAt: now - 100 },
    };
    const due = getDueSrsCards(deck, now);
    expect(due.map((card) => card.term)).toEqual(["C", "A"]);
  });

  it("rateGlossaryCard menyimpan jadwal terbaru dan mengubah urutan", () => {
    const now = 2_000_000;
    ensureDeckForTerms(["ROI", "SRS"], now);

    const deck = rateGlossaryCard("ROI", "good", now);
    expect(deck[normalizeSrsTerm("ROI")].repetitions).toBe(1);
    expect(deck[normalizeSrsTerm("ROI")].dueAt).toBe(now + SRS_DAY_MS);

    const ordered = getOrderedSrsCards(deck);
    // SRS belum direview (dueAt = now) sehingga muncul lebih dulu.
    expect(ordered[0].term).toBe("SRS");
  });

  it("getSrsStats menghitung total, jatuh tempo, dan dikuasai", () => {
    const now = 3_000_000;
    const deck = {
      a: {
        ...createSrsCard("A", now),
        repetitions: 2,
        dueAt: now + SRS_DAY_MS,
      },
      b: { ...createSrsCard("B", now), dueAt: now - 1 },
      c: { ...createSrsCard("C", now), dueAt: now - 2 },
    };
    const stats = getSrsStats(deck, now);
    expect(stats.total).toBe(3);
    expect(stats.due).toBe(2);
    expect(stats.mastered).toBe(1);
  });

  it("mengabaikan data storage yang rusak dan menyaring bentuk tidak valid", () => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.GLOSSARY_SRS, "{bukan json");
    }
    // loadGlossaryDeck harus aman dalam kondisi apa pun.
    expect(() => loadGlossaryDeck()).not.toThrow();

    saveGlossaryDeck({
      valid: { ...createSrsCard("Valid", 0), dueAt: 0 },
    });
    expect(loadGlossaryDeck().valid.term).toBe("Valid");
  });
});
