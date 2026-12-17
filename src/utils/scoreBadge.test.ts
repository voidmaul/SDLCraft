import { describe, it, expect } from "vitest";
import { getScoreBadge, isPassingScore, PASS_SCORE } from "./scoreBadge";
import { calculateModelScore, matcherQuestions } from "../data/comparisonData";

describe("scoreBadge & certification tiers", () => {
  it("SDLC Explorer untuk skor < 60 (batas 59)", () => {
    [0, 40, 59].forEach((score) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe("SDLC Explorer");
      expect(badge.subtitle).toBe("Fondasi awal - belum lulus");
      expect(badge.passed).toBe(false);
    });
  });

  it("Junior Analyst belum lulus untuk skor 60–69", () => {
    [60, 65, 69].forEach((score) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe("Junior Analyst");
      expect(badge.subtitle).toBe("Hampir lulus - butuh minimal 70%");
      expect(badge.passed).toBe(false);
    });
  });

  it("System Analyst · Emerging untuk skor 70–79", () => {
    [70, 75, 79].forEach((score) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe("System Analyst · Emerging");
      expect(badge.subtitle).toBe("Lulus - Fondasi alur SDLC terbentuk");
      expect(badge.passed).toBe(true);
    });
  });

  it("System Analyst · Proficient untuk skor 80–85", () => {
    [80, 82, 85].forEach((score) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe("System Analyst · Proficient");
      expect(badge.subtitle).toBe("Lulus - Analisis skenario matang");
      expect(badge.passed).toBe(true);
    });
  });

  it("Lead Solution Architect · Distinguished untuk skor 86–100", () => {
    [86, 90, 100].forEach((score) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe("Lead Solution Architect · Distinguished");
      expect(badge.subtitle).toBe("Penguasaan arsitektur tingkat tinggi");
      expect(badge.passed).toBe(true);
    });
  });

  it("memetakan semua batas threshold secara konsisten", () => {
    const boundaries: Array<[number, string, boolean]> = [
      [59, "SDLC Explorer", false],
      [60, "Junior Analyst", false],
      [69, "Junior Analyst", false],
      [70, "System Analyst · Emerging", true],
      [79, "System Analyst · Emerging", true],
      [80, "System Analyst · Proficient", true],
      [85, "System Analyst · Proficient", true],
      [86, "Lead Solution Architect · Distinguished", true],
      [100, "Lead Solution Architect · Distinguished", true],
    ];

    boundaries.forEach(([score, label, passed]) => {
      const badge = getScoreBadge(score);
      expect(badge.label).toBe(label);
      expect(badge.passed).toBe(passed);
    });
  });

  it("isPassingScore konsisten dengan PASS_SCORE", () => {
    expect(PASS_SCORE).toBe(70);
    expect(isPassingScore(59)).toBe(false);
    expect(isPassingScore(60)).toBe(false);
    expect(isPassingScore(69)).toBe(false);
    expect(isPassingScore(70)).toBe(true);
    expect(isPassingScore(100)).toBe(true);
  });
});

describe("calculateModelScore logic", () => {
  it("merekomendasikan Waterfall saat seluruh kriteria mendukung Waterfall", () => {
    const answers = Object.fromEntries(
      matcherQuestions.map((q) => [q.id, "waterfall" as const])
    );
    const result = calculateModelScore(answers);
    expect(result.model).toBe("waterfall");
    expect(result.score).toBe(100);
    expect(result.margin).toBe(1);
    expect(result.contributions).toHaveLength(matcherQuestions.length);
  });

  it("merekomendasikan Agile saat seluruh kriteria mendukung Agile", () => {
    const answers = Object.fromEntries(
      matcherQuestions.map((q) => [q.id, "agile" as const])
    );
    const result = calculateModelScore(answers);
    expect(result.model).toBe("agile");
    expect(result.score).toBe(100);
    expect(result.margin).toBe(1);
    expect(result.contributions).toHaveLength(matcherQuestions.length);
  });

  it("menghasilkan hybrid saat margin bobot < 0.2", () => {
    const answers: Record<string, "waterfall" | "agile"> = {
      requirements: "waterfall", // 3
      timeline: "waterfall", // 2
      compliance: "agile", // 3
      client: "agile", // 1
      team: "agile", // 1
    };
    const result = calculateModelScore(answers);
    expect(result.model).toBe("hybrid");
    expect(result.margin).toBeLessThan(0.2);
    expect(result.score).toBe(50);
  });

  it("mengabaikan kunci asing di luar matcherQuestions", () => {
    const valid = Object.fromEntries(
      matcherQuestions.map((q) => [q.id, "waterfall" as const])
    );
    const withForeign = { ...valid, tidakDikenal: "agile" as const };
    const result = calculateModelScore(withForeign);
    expect(result.model).toBe("waterfall");
    expect(result.score).toBe(100);
    expect(result.contributions).toHaveLength(matcherQuestions.length);
    expect(result.contributions.some((c) => c.id === "tidakDikenal")).toBe(false);
  });

  it("kontribusi memuat label, pilihan, bobot, dan dukungan yang sesuai", () => {
    const answers: Record<string, "waterfall" | "agile"> = {
      requirements: "agile",
      timeline: "waterfall",
    };
    const result = calculateModelScore(answers);
    expect(result.contributions).toHaveLength(2);
    result.contributions.forEach((contribution) => {
      const question = matcherQuestions.find((q) => q.id === contribution.id);
      expect(question).toBeDefined();
      expect(contribution.weight).toBe(question!.weight);
      expect(contribution.supports).toBe(answers[contribution.id]);
      expect(contribution.label).toBe(question!.label);
      expect(contribution.choice.length).toBeGreaterThan(0);
    });
  });
});
