import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  isPracticeDraftValid,
  computePracticeAccuracy,
  tokenizeMeaningful,
  getAccuracyCategory,
  PRACTICE_DRAFT_MIN_CHARS,
  PRACTICE_DRAFT_MIN_WORDS,
} from "./practiceValidator";
import { getItem, setItem, STORAGE_KEYS } from "./progressStorage";
import { practiceByPhase } from "../data/learningOutcomes";
import type { SdlcPhaseId } from "../data/sdlcData";

// Mock localStorage untuk menguji persistensi sdlc_practice_drafts per fase.
const originalLocalStorage = globalThis.localStorage;

function createMockLocalStorage() {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    key: (index: number): string | null =>
      Array.from(store.keys())[index] ?? null,
    getItem: (key: string): string | null => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
  } as unknown as Storage;
}

beforeEach(() => {
  vi.stubGlobal("localStorage", createMockLocalStorage());
});

afterEach(() => {
  vi.restoreAllMocks();
  if (originalLocalStorage) {
    vi.stubGlobal("localStorage", originalLocalStorage);
  }
});

describe("practiceValidator - validatePracticeDraft", () => {
  it("mengembalikan isValid false untuk draft kosong", () => {
    const result = isPracticeDraftValid("");
    expect(result.isValid).toBe(false);
    expect(result.nonSpaceChars).toBe(0);
    expect(result.wordCount).toBe(0);
  });

  it("mengembalikan isValid false untuk draft hanya spasi", () => {
    const result = isPracticeDraftValid("   \t   ");
    expect(result.isValid).toBe(false);
    expect(result.nonSpaceChars).toBe(0);
  });

  it("mengembalikan isValid false bila karakter non-spasi di bawah batas", () => {
    const result = isPracticeDraftValid("abc def");
    expect(result.isValid).toBe(false);
    expect(result.nonSpaceChars).toBeLessThan(PRACTICE_DRAFT_MIN_CHARS);
  });

  it("mengembalikan isValid false bila jumlah kata di bawah batas meski panjang cukup", () => {
    const result = isPracticeDraftValid("aaaaaaaaaaaaaaa");
    expect(result.isValid).toBe(false);
    expect(result.wordCount).toBeLessThan(PRACTICE_DRAFT_MIN_WORDS);
  });

  it("mengembalikan isValid true bila memenuhi minimal karakter dan kata", () => {
    const result = isPracticeDraftValid("aaaa bbbb cccc dddd");
    expect(result.isValid).toBe(true);
    expect(result.nonSpaceChars).toBeGreaterThanOrEqual(PRACTICE_DRAFT_MIN_CHARS);
    expect(result.wordCount).toBeGreaterThanOrEqual(PRACTICE_DRAFT_MIN_WORDS);
  });

  it("menampilkan petunjuk yang memuat batas minimal", () => {
    const result = isPracticeDraftValid("abc");
    expect(result.hint).toContain(String(PRACTICE_DRAFT_MIN_CHARS));
    expect(result.hint).toContain(String(PRACTICE_DRAFT_MIN_WORDS));
  });
});

describe("practiceValidator - computePracticeAccuracy", () => {
  const concepts = [
    { label: "Kelayakan", keywords: ["kelayakan", "feasibility", "biaya", "manfaat"] },
    { label: "Stakeholder", keywords: ["stakeholder", "sponsor", "direktur"] },
    { label: "TELOS", keywords: ["TELOS", "teknis", "ekonomis", "operasional"] },
  ];

  const expectedAnswer =
    "Apakah manfaat finansial (ROI/payback period) melebihi biaya pengembangan dan operasional? Apakah infrastruktur, data, dan tim tersedia secara teknis? Apakah proses bisnis dan regulasi mendukung, serta siapa sponsor yang menyetujui ruang lingkup?";

  it("mengembalikan skor 0% untuk draft kosong", () => {
    const result = computePracticeAccuracy("", expectedAnswer, concepts);
    expect(result.score).toBe(0);
    expect(result.covered).toEqual([]);
    expect(result.missing).toEqual(["Kelayakan", "Stakeholder", "TELOS"]);
  });

  it("mengembalikan skor tinggi bila semua konsep tercakup", () => {
    const draft =
      "Studi kelayakan mencakup analisis biaya dan manfaat finansial. Stakeholder dan direktur terlibat. Aspek teknis, ekonomis, dan operasional dievaluasi melalui TELOS.";
    const result = computePracticeAccuracy(draft, expectedAnswer, concepts);
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.covered).toHaveLength(3);
    expect(result.missing).toHaveLength(0);
    expect(result.category).toBe("Sangat Sesuai");
  });

  it("mengembalikan skor parsial bila sebagian konsep tercakup", () => {
    const draft = "Hanya biaya dan manfaat yang dipertimbangkan.";
    const result = computePracticeAccuracy(draft, expectedAnswer, concepts);
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
    expect(result.covered).toContain("Kelayakan");
  });

  it("menangani sinonim kata kunci dalam requiredConcepts", () => {
    const draft =
      "Feasibility analysis covering financial benefits and costs for the sponsor and director.";
    const result = computePracticeAccuracy(draft, expectedAnswer, concepts);
    // "feasibility" dan "financial/manfaat" serta "sponsor"/"direktur" cocok dengan sinonim.
    expect(result.covered).toContain("Kelayakan");
    expect(result.covered).toContain("Stakeholder");
  });

  it("kategorikan skor <40 sebagai Perlu Dilengkapi", () => {
    expect(getAccuracyCategory(10)).toBe("Perlu Dilengkapi");
    expect(getAccuracyCategory(39)).toBe("Perlu Dilengkapi");
  });

  it("kategorikan skor 40-69 sebagai Cukup Sesuai", () => {
    expect(getAccuracyCategory(40)).toBe("Cukup Sesuai");
    expect(getAccuracyCategory(69)).toBe("Cukup Sesuai");
  });

  it("kategorikan skor >=70 sebagai Sangat Sesuai", () => {
    expect(getAccuracyCategory(70)).toBe("Sangat Sesuai");
    expect(getAccuracyCategory(100)).toBe("Sangat Sesuai");
  });
});

describe("practiceValidator - tokenizeMeaningful (stopword removal)", () => {
  it("menghapus stopword Bahasa Indonesia dan tanda baca", () => {
    const tokens = tokenizeMeaningful("Yang dan di ke dari pada untuk adalah.");
    expect(tokens).not.toContain("yang");
    expect(tokens).not.toContain("dan");
    expect(tokens).not.toContain("di");
    expect(tokens).not.toContain("ke");
    expect(tokens).not.toContain("dari");
    expect(tokens).not.toContain("pada");
    expect(tokens).not.toContain("untuk");
    expect(tokens).not.toContain("adalah");
  });

  it("mengembalikan token kata bermakna yang di-lowercase", () => {
    const tokens = tokenizeMeaningful("Analisis Kebutuhan Sistem!");
    expect(tokens).toContain("analisis");
    expect(tokens).toContain("kebutuhan");
    expect(tokens).toContain("sistem");
  });
});

describe("practiceValidator - persistensi sdlc_practice_drafts per fase", () => {
  it("menyimpan dan memuat draft per fase sehingga tidak hilang saat refresh/pindah fase", () => {
    const phaseId = "planning";
    const draft = "Studi kelayakan mencakup analisis biaya dan manfaat finansial yang matang.";

    // Simpan draft per fase (mirip alur di SdlcRoadmap).
    const rawBefore = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
    const drafts = rawBefore ? JSON.parse(rawBefore) : {};
    setItem(STORAGE_KEYS.PRACTICE_DRAFTS, JSON.stringify({ ...drafts, [phaseId]: draft }));

    // Simulasi refresh / pindah fase lalu kembali: ambil kembali dari storage.
    const rawAfter = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
    const loaded = rawAfter ? JSON.parse(rawAfter) : {};
    expect(loaded[phaseId]).toBe(draft);

    // Draft fase lain tidak terpengaruh.
    setItem("sdlc_practice_drafts", JSON.stringify({ ...loaded, analysis: "draft analysis" }));
    const rawFinal = getItem(STORAGE_KEYS.PRACTICE_DRAFTS);
    const finalDrafts = rawFinal ? JSON.parse(rawFinal) : {};
    expect(finalDrafts[phaseId]).toBe(draft);
    expect(finalDrafts.analysis).toBe("draft analysis");
  });
});

describe("practiceValidator - invarian expectedAnswer pada seluruh fase", () => {
  const phaseIds: SdlcPhaseId[] = [
    "planning",
    "analysis",
    "design",
    "development",
    "testing",
    "deployment",
    "maintenance",
  ];

  it.each(phaseIds)(
    "fase %s: expectedAnswer menghasilkan skor >= 90, kategori Sangat Sesuai, dan missing kosong",
    (phaseId) => {
      const item = practiceByPhase[phaseId];
      const result = computePracticeAccuracy(
        item.expectedAnswer,
        item.expectedAnswer,
        item.requiredConcepts,
      );
      expect(result.score).toBeGreaterThanOrEqual(90);
      expect(result.category).toBe("Sangat Sesuai");
      expect(result.missing).toEqual([]);
    },
  );
});
