import { describe, it, expect } from "vitest";
import type { GlossaryEntry } from "../data/glossary";
import {
  getAllGlossaryEntries,
  prepareGlossaryEntries,
  splitTextByGlossary,
  containsGlossaryTerm,
} from "./glossaryMatcher";

const entries: GlossaryEntry[] = [
  { term: "Project Charter", definition: "Dokumen otorisasi proyek." },
  { term: "ROI", definition: "Return on Investment." },
  { term: "Index", definition: "Struktur bantu basis data." },
  { term: "CI/CD", definition: "Continuous Integration/Continuous Delivery." },
  {
    term: "Change Request (CR)",
    definition: "Permintaan perubahan formal.",
  },
  { term: "Test Plan", definition: "Rencana pengujian." },
  { term: "Test", definition: "Istilah pendek untuk pengujian." },
];

describe("glossaryMatcher - pencocokan istilah", () => {
  it("mendeteksi istilah tanpa membedakan huruf besar/kecil", () => {
    const segments = splitTextByGlossary(
      "tim menyusun PROJECT CHARTER sebelum rilis",
      entries,
    );
    const term = segments.find((segment) => segment.type === "term");
    expect(term).toBeDefined();
    if (term?.type === "term") {
      expect(term.value).toBe("PROJECT CHARTER");
      expect(term.term).toBe("Project Charter");
      expect(term.definition).toBe("Dokumen otorisasi proyek.");
    }
  });

  it("tidak memotong kata sebagian (Index tidak cocok di indexing)", () => {
    const segments = splitTextByGlossary("peng indexing tabel", entries);
    expect(segments.every((segment) => segment.type === "text")).toBe(true);
    expect(containsGlossaryTerm("peng indexing tabel", entries)).toBe(false);
  });

  it("mencocokkan istilah di batas tanda baca dan garis miring", () => {
    const withSlash = splitTextByGlossary("Pipeline CI/CD berjalan", entries);
    expect(withSlash.some((segment) => segment.type === "term")).toBe(true);

    const withParen = splitTextByGlossary(
      "Ajukan Change Request (CR) baru.",
      entries,
    );
    const term = withParen.find((segment) => segment.type === "term");
    if (term?.type === "term") {
      expect(term.term).toBe("Change Request (CR)");
    } else {
      throw new Error("Istilah Change Request (CR) tidak terdeteksi");
    }
  });

  it("memprioritaskan istilah terpanjang pada posisi yang sama", () => {
    const segments = splitTextByGlossary("Buat Test Plan dulu", entries);
    const term = segments.find((segment) => segment.type === "term");
    if (term?.type === "term") {
      expect(term.term).toBe("Test Plan");
    } else {
      throw new Error("Istilah Test Plan tidak terdeteksi");
    }
  });

  it("menangani beberapa kemunculan sekaligus", () => {
    const segments = splitTextByGlossary("ROI naik, lalu ROI stabil", entries);
    const terms = segments.filter((segment) => segment.type === "term");
    expect(terms).toHaveLength(2);
  });

  it("mengembalikan array kosong untuk teks kosong", () => {
    expect(splitTextByGlossary("", entries)).toEqual([]);
  });

  it("mengembalikan teks utuh bila tidak ada istilah yang cocok", () => {
    const segments = splitTextByGlossary("kalimat biasa saja", entries);
    expect(segments).toEqual([{ type: "text", value: "kalimat biasa saja" }]);
  });
});

describe("glossaryMatcher - keamanan XSS", () => {
  it("tidak menghasilkan HTML dari input berbahaya", () => {
    const payload = `<script>alert("xss")</script> Project Charter & <img src=x onerror=alert(1)>`;
    const segments = splitTextByGlossary(payload, entries);

    // Tidak ada segmen yang berisi markup hasil rakitan; teks sumber dikembalikan apa adanya.
    const combinedText = segments
      .map((segment) => segment.value)
      .join("");
    expect(combinedText).toBe(payload);
    expect(segments.some((segment) => segment.type === "term")).toBe(true);

    for (const segment of segments) {
      expect(segment.value).not.toContain("<span");
      expect(segment.value).not.toContain("dangerouslySetInnerHTML");
    }
  });
});

describe("glossaryMatcher - penyiapan daftar", () => {
  it("mendeduplikasi istilah tanpa membedakan huruf besar/kecil", () => {
    const prepared = prepareGlossaryEntries([
      { term: "ROI", definition: "pertama" },
      { term: "roi", definition: "kedua" },
    ]);
    expect(prepared).toHaveLength(1);
    expect(prepared[0].definition).toBe("pertama");
  });

  it("mengurutkan istilah terpanjang lebih dulu", () => {
    const prepared = prepareGlossaryEntries([
      { term: "Test", definition: "a" },
      { term: "Test Plan", definition: "b" },
      { term: "BVA", definition: "c" },
    ]);
    expect(prepared[0].term).toBe("Test Plan");
    expect(prepared[prepared.length - 1].term).toBe("BVA");
  });

  it("mengumpulkan seluruh istilah glosarium dari semua fase", () => {
    const all = getAllGlossaryEntries();
    expect(all.length).toBeGreaterThan(50);
    expect(all.some((entry) => entry.term === "TELOS")).toBe(true);
    expect(all.some((entry) => entry.term === "SLA")).toBe(true);
  });
});
