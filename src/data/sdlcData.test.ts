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

      it("follows the unified KlinikKita thread product", () => {
        expect(phase.caseStudy.projectName).toContain("KlinikKita");
        expect(phase.caseStudy.domainTag).toContain("KlinikKita");
      });

      it("provides a concise everyday analogy (max 2 sentences)", () => {
        expect(phase.analogy.title.trim().length).toBeGreaterThan(0);
        expect(phase.analogy.scenario.trim().length).toBeGreaterThan(0);
        expect(countSentences(phase.analogy.scenario)).toBeLessThanOrEqual(2);
      });

      it("provides a structured workedExample artifact", () => {
        expect(phase.workedExample.title.trim().length).toBeGreaterThan(0);
        expect(phase.workedExample.artifactName.trim().length).toBeGreaterThan(0);
        expect(phase.workedExample.context.trim().length).toBeGreaterThan(0);
        expect(phase.workedExample.sections.length).toBeGreaterThanOrEqual(2);
        for (const section of phase.workedExample.sections) {
          expect(section.heading.trim().length).toBeGreaterThan(0);
          const hasContent = Boolean(section.content?.trim()) || (section.items?.length ?? 0) > 0;
          expect(hasContent).toBe(true);
        }
      });

      it("provides careerContext with handoffs and interview guidance", () => {
        expect(phase.careerContext.handoffs.length).toBeGreaterThanOrEqual(2);
        for (const handoff of phase.careerContext.handoffs) {
          expect(handoff.from.trim().length).toBeGreaterThan(0);
          expect(handoff.to.trim().length).toBeGreaterThan(0);
          expect(handoff.deliverable.trim().length).toBeGreaterThan(0);
        }
        expect(phase.careerContext.interviewQuestion.trim().length).toBeGreaterThan(0);
        expect(phase.careerContext.interviewGuide.trim().length).toBeGreaterThan(0);
      });

      it("provides two concise crossIndustryNotes (1-2 sentences each)", () => {
        expect(phase.caseStudy.crossIndustryNotes).toHaveLength(2);
        for (const note of phase.caseStudy.crossIndustryNotes) {
          expect(note.sector.trim().length).toBeGreaterThan(0);
          const sentences = countSentences(note.adaptation);
          expect(sentences).toBeGreaterThanOrEqual(1);
          expect(sentences).toBeLessThanOrEqual(2);
        }
      });
    });
  }
});
