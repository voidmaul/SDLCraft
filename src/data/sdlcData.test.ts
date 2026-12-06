import { describe, it, expect } from "vitest";
import { sdlcPhases } from "./sdlcData";

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

const countSentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean).length;

describe("sdlcPhases case study content", () => {
  it("contains exactly seven SDLC phases", () => {
    expect(sdlcPhases).toHaveLength(7);
  });

  for (const phase of sdlcPhases) {
    describe(`phase ${phase.number}: ${phase.name}`, () => {
      it("has a concise 2-3 sentence executive summary", () => {
        const summary = phase.caseStudy.executiveSummary.trim();
        expect(summary.length).toBeGreaterThan(0);
        expect(countSentences(summary)).toBeGreaterThanOrEqual(2);
        expect(countSentences(summary)).toBeLessThanOrEqual(3);
      });

      it("standardizes the full story at roughly 200-250 words", () => {
        const words = countWords(phase.caseStudy.description);
        expect(words).toBeGreaterThanOrEqual(200);
        expect(words).toBeLessThanOrEqual(250);
      });

      it("provides a domain tag and key output highlight", () => {
        expect(phase.caseStudy.domainTag?.trim().length).toBeGreaterThan(0);
        expect(phase.caseStudy.highlight.trim().length).toBeGreaterThan(0);
      });

      it("keeps the executive summary distinct from the full story", () => {
        expect(phase.caseStudy.executiveSummary).not.toBe(phase.caseStudy.description);
      });
    });
  }
});
