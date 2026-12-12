import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getItem,
  setItem,
  removeItem,
  isStorageAvailable,
  STORAGE_KEYS,
  SESSION_TTL_MS,
  exportProgressData,
  importProgressData,
  isQuizSessionExpired,
  clearSdlcStorage,
  createProgressMailto,
  createProgressSummaryText,
} from "./progressStorage";

// Mock localStorage untuk menguji fallback in-memory dan error handling.
const originalLocalStorage = globalThis.localStorage;

function createMockLocalStorage(shouldThrowOnSet: boolean = false) {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    key: (index: number): string | null =>
      Array.from(store.keys())[index] ?? null,
    getItem: (key: string): string | null => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (shouldThrowOnSet) {
        const e = new Error("QuotaExceededError") as Error & { code?: string };
        e.code = "QuotaExceededError";
        throw e;
      }
      store.set(key, value);
    },
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
  } as unknown as Storage;
}

beforeEach(() => {
  // Reset setiap tes: gunakan in-memory melalui mock localStorage yang valid.
  vi.stubGlobal(
    "localStorage",
    createMockLocalStorage(false),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  if (originalLocalStorage) {
    vi.stubGlobal("localStorage", originalLocalStorage);
  }
});

describe("progressStorage - dasar", () => {
  it("setItem/getItem/removeItem berfungsi", () => {
    setItem("sdlc_test_key", "hello");
    expect(getItem("sdlc_test_key")).toBe("hello");
    removeItem("sdlc_test_key");
    expect(getItem("sdlc_test_key")).toBeNull();
  });

  it("isStorageAvailable mengembalikan boolean", () => {
    expect(typeof isStorageAvailable()).toBe("boolean");
  });
});

describe("progressStorage - TTL 30 hari", () => {
  it("isQuizSessionExpired mengembalikan true untuk data kosong", () => {
    expect(isQuizSessionExpired(null)).toBe(true);
    expect(isQuizSessionExpired("")).toBe(true);
    expect(isQuizSessionExpired("bukan-json")).toBe(true);
  });

  it("sesi masih aktif bila lastUpdatedAt dalam 30 hari", () => {
    const now = Date.now();
    const payload = JSON.stringify({ lastUpdatedAt: now });
    expect(isQuizSessionExpired(payload)).toBe(false);
  });

  it("sesi kadaluarsa bila lastUpdatedAt lebih dari 30 hari", () => {
    const old = Date.now() - SESSION_TTL_MS - 1000;
    const payload = JSON.stringify({ lastUpdatedAt: old });
    expect(isQuizSessionExpired(payload)).toBe(true);
  });

  it("sesi kadaluarsa bila lastUpdatedAt hilang", () => {
    const payload = JSON.stringify({ quizState: "active" });
    expect(isQuizSessionExpired(payload)).toBe(true);
  });
});

describe("progressStorage - Export/Import", () => {
  it("exportProgressData menghasilkan objek valid dengan schemaVersion", () => {
    setItem(STORAGE_KEYS.USER_NAME, "Budi");
    setItem(STORAGE_KEYS.BEST_SCORE, "85");
    setItem(
      STORAGE_KEYS.LEARNED_PHASES,
      JSON.stringify(["planning", "analysis"]),
    );

    const data = exportProgressData();
    expect(data.schemaVersion).toBe(1);
    expect(typeof data.exportedAt).toBe("number");
    expect(data.userName).toBe("Budi");
    expect(data.bestScore).toBe(85);
    expect(data.learnedPhases).toEqual(["planning", "analysis"]);
  });

  it("importProgressData menerima JSON valid dan menyimpan ke storage", () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      exportedAt: Date.now(),
      userName: "Siti",
      learnedPhases: ["planning"],
      bestScore: 90,
      practiceDrafts: {},
      questionHistory: {},
    });
    expect(() => importProgressData(json)).not.toThrow();
    expect(getItem(STORAGE_KEYS.USER_NAME)).toBe("Siti");
    expect(getItem(STORAGE_KEYS.BEST_SCORE)).toBe("90");
  });

  it("importProgressData menolak JSON tidak valid dengan pesan aman", () => {
    expect(() => importProgressData("bukan-json")).toThrow();
    expect(() => importProgressData("[]")).toThrow();
    expect(() => importProgressData("{}")).toThrow();
    expect(() =>
      importProgressData(
        JSON.stringify({ schemaVersion: 999, userName: "X" }),
      ),
    ).toThrow();
    expect(() =>
      importProgressData(
        JSON.stringify({ schemaVersion: 1, bestScore: "tidak-angka" }),
      ),
    ).toThrow();
  });

  it("importProgressData tidak merusak state aktif saat gagal", () => {
    setItem(STORAGE_KEYS.USER_NAME, "Awal");
    try {
      importProgressData(
        JSON.stringify({ schemaVersion: 1, bestScore: "tidak-angka" }),
      );
    } catch {
      // diharapkan gagal
    }
    expect(getItem(STORAGE_KEYS.USER_NAME)).toBe("Awal");
  });

  it("importProgressData mensanitasi userName (anti-XSS)", () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      exportedAt: Date.now(),
      userName: "<script>alert('xss')</script>",
      learnedPhases: [],
      bestScore: null,
      practiceDrafts: {},
      questionHistory: {},
    });
    importProgressData(json);
    expect(getItem(STORAGE_KEYS.USER_NAME)).not.toContain("<script>");
    expect(getItem(STORAGE_KEYS.USER_NAME)).toContain("alert");
  });
});

describe("progressStorage - clearSdlcStorage", () => {
  it("membersihkan seluruh key sdlc_*", () => {
    setItem(STORAGE_KEYS.USER_NAME, "Budi");
    setItem(STORAGE_KEYS.BEST_SCORE, "80");
    clearSdlcStorage();
    expect(getItem(STORAGE_KEYS.USER_NAME)).toBeNull();
    expect(getItem(STORAGE_KEYS.BEST_SCORE)).toBeNull();
  });
});

describe("progressStorage - fallback in-memory saat localStorage error", () => {
  it("tetap berfungsi saat localStorage melempar QuotaExceededError", () => {
    vi.stubGlobal("localStorage", createMockLocalStorage(true));
    // storage.instance dibuat saat impor dengan available=true, namun
    // setItem akan fallback ke in-memory saat localStorage melempar.
    setItem("sdlc_fallback_test", "nilai");
    expect(getItem("sdlc_fallback_test")).toBe("nilai");
    removeItem("sdlc_fallback_test");
    expect(getItem("sdlc_fallback_test")).toBeNull();
  });
});

describe("progressStorage - helper utilitas", () => {
  it("createProgressMailto menghasilkan tautan mailto", () => {
    setItem(STORAGE_KEYS.USER_NAME, "Budi");
    setItem(STORAGE_KEYS.BEST_SCORE, "85");
    setItem(STORAGE_KEYS.LEARNED_PHASES, JSON.stringify(["planning"]));
    const mailto = createProgressMailto();
    expect(mailto.startsWith("mailto:")).toBe(true);
    expect(mailto).toContain("subject=");
    expect(mailto).toContain("body=");
  });

  it("createProgressSummaryText menghasilkan ringkasan teks yang terbaca", () => {
    setItem(STORAGE_KEYS.USER_NAME, "Budi");
    setItem(STORAGE_KEYS.BEST_SCORE, "85");
    setItem(STORAGE_KEYS.LEARNED_PHASES, JSON.stringify(["planning", "analysis"]));
    const summary = createProgressSummaryText();
    expect(summary).toContain("Ringkasan Progres Belajar SDLCraft");
    expect(summary).toContain("Nama: Budi");
    expect(summary).toContain("Fase dipahami: 2/7 (29%)");
    expect(summary).toContain("Skor terbaik: 85");
    // Bukan URL terenkode.
    expect(summary).not.toContain("%20");
    expect(summary).not.toContain("mailto:");
  });
});
