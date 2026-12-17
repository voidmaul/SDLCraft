import { describe, expect, it } from "vitest";
import {
  createMulberry32,
  deriveQuestionSeed,
  getOptionDisplayLabel,
  shuffleArray,
  shuffleMatchingRightOptions,
  shuffleQuestionOptions,
} from "./quizShuffle";
import type { MatchingPair, QuizOption } from "../data/quizData";

describe("quizShuffle", () => {
  describe("createMulberry32", () => {
    it("produces deterministic sequence in [0, 1) for the same seed", () => {
      const rngA = createMulberry32(42);
      const rngB = createMulberry32(42);
      const seqA = Array.from({ length: 10 }, () => rngA());
      const seqB = Array.from({ length: 10 }, () => rngB());

      expect(seqA).toEqual(seqB);
      for (const val of seqA) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(1);
      }
    });

    it("produces different sequences for different seeds", () => {
      const rngA = createMulberry32(1);
      const rngB = createMulberry32(2);
      expect(rngA()).not.toBe(rngB());
    });
  });

  describe("shuffleArray", () => {
    it("does not mutate the input array", () => {
      const original = [1, 2, 3, 4, 5];
      const snapshot = [...original];
      const shuffled = shuffleArray(original, 12345);

      expect(original).toEqual(snapshot);
      expect(shuffled).toHaveLength(original.length);
      expect(shuffled.sort((a, b) => a - b)).toEqual(original);
    });

    it("is deterministic for a given seed", () => {
      const items = ["a", "b", "c", "d", "e"];
      expect(shuffleArray(items, 999)).toEqual(shuffleArray(items, 999));
    });
  });

  describe("shuffleQuestionOptions", () => {
    const sampleOptions: QuizOption[] = [
      { id: "a", text: "Opsi A" },
      { id: "b", text: "Opsi B" },
      { id: "c", text: "Opsi C" },
      { id: "d", text: "Opsi D" },
    ];

    it("preserves all options without mutating the source", () => {
      const snapshot = sampleOptions.map((o) => ({ ...o }));
      const shuffled = shuffleQuestionOptions(sampleOptions, 101, 5);

      expect(sampleOptions).toEqual(snapshot);
      expect(shuffled).toHaveLength(4);
      expect(shuffled.map((o) => o.id).sort()).toEqual(["a", "b", "c", "d"]);
    });

    it("produces identical order for identical sessionSeed and questionId", () => {
      const first = shuffleQuestionOptions(sampleOptions, 777, 12);
      const second = shuffleQuestionOptions(sampleOptions, 777, 12);
      expect(first).toEqual(second);
    });

    it("produces varied orders across different seeds or questionIds", () => {
      const orders = new Set<string>();
      for (let seed = 1; seed <= 20; seed++) {
        const res = shuffleQuestionOptions(sampleOptions, seed, 1);
        orders.add(res.map((o) => o.id).join(","));
      }
      expect(orders.size).toBeGreaterThan(1);
    });
  });

  describe("shuffleMatchingRightOptions", () => {
    const samplePairs: MatchingPair[] = [
      { leftId: "l1", leftText: "Kiri 1", rightId: "r1", rightText: "Kanan 1" },
      { leftId: "l2", leftText: "Kiri 2", rightId: "r2", rightText: "Kanan 2" },
      { leftId: "l3", leftText: "Kiri 3", rightId: "r3", rightText: "Kanan 3" },
      { leftId: "l4", leftText: "Kiri 4", rightId: "r4", rightText: "Kanan 4" },
    ];

    it("returns only rightId and rightText in deterministic shuffled order", () => {
      const first = shuffleMatchingRightOptions(samplePairs, 55, 8);
      const second = shuffleMatchingRightOptions(samplePairs, 55, 8);

      expect(first).toEqual(second);
      expect(first).toHaveLength(4);
      expect(first.map((r) => r.rightId).sort()).toEqual(["r1", "r2", "r3", "r4"]);
      for (const item of first) {
        expect(Object.keys(item).sort()).toEqual(["rightId", "rightText"]);
      }
    });
  });

  describe("deriveQuestionSeed & getOptionDisplayLabel", () => {
    it("derives distinct 32-bit unsigned integers", () => {
      const s1 = deriveQuestionSeed(10, 1);
      const s2 = deriveQuestionSeed(10, 2);
      expect(s1).not.toBe(s2);
      expect(s1).toBeGreaterThanOrEqual(0);
    });

    it("maps indices to uppercase letters", () => {
      expect(getOptionDisplayLabel(0)).toBe("A");
      expect(getOptionDisplayLabel(1)).toBe("B");
      expect(getOptionDisplayLabel(2)).toBe("C");
      expect(getOptionDisplayLabel(3)).toBe("D");
      expect(getOptionDisplayLabel(4)).toBe("E");
    });
  });
});
