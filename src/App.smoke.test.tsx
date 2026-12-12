import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import App from "./App";
import ModelComparison from "./components/ModelComparison";
import QuizSection from "./components/QuizSection";
import { ReviewScreen } from "./components/quiz/ReviewScreen";
import { FeedbackCard } from "./components/quiz/FeedbackCard";
import { OptionButton } from "./components/quiz/OptionButton";
import { quizQuestions } from "./data/quizData";
import { AudioProvider } from "./context/AudioContext";

// Smoke test: memastikan seluruh pohon komponen (Navbar, Hero, Roadmap,
// fallback section lazy, Footer + AudioProvider & ErrorBoundary) dapat
// dirender tanpa melempar error. Efek browser (localStorage,
// IntersectionObserver, AudioContext) tidak dijalankan saat SSR sehingga
// aman di environment node. Section lazy (Comparison & Quiz) menampilkan
// fallback Suspense saat SSR; label navigasinya tetap dirender oleh Navbar.
describe("App render smoke test", () => {
  it("renders the full component tree without crashing", () => {
    const html = renderToString(<App />);
    expect(html).toContain("SDLCraft");
    expect(html).toContain("7 Fase SDLC Pipeline");
    expect(html).toContain("Waterfall vs Agile");
    expect(html).toContain("Kuis Studi Kasus");
    expect(html).toContain("Memuat");
  });

  it("renders the overall learning outcomes block with a collapsible toggle", () => {
    const html = renderToString(<App />);
    expect(html).toContain("Apa yang Akan Kamu Kuasai");
    expect(html).toContain("Lihat 5 Capaian");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="hero-learning-outcomes"');
    expect(html).toContain("Menyelesaikan skenario evaluasi kuis dengan skor kelulusan minimal 70%.");
  });

  it("exposes a polite live region for the 'Tandai Paham' progress announcement", () => {
    const html = renderToString(<App />);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-atomic="true"');
  });

  it("renders lazy sections (Comparison & Quiz) within the motion/audio providers", () => {
    const html = renderToString(
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <AudioProvider>
            <ModelComparison />
            <QuizSection learnedPhases={new Set<string>()} />
          </AudioProvider>
        </MotionConfig>
      </LazyMotion>
    );
    expect(html).toContain("Waterfall vs. Agile Scrum");
    expect(html).toContain("Interactive Model Matcher");
    expect(html).toContain("Kuis Studi Kasus SDLC");
    expect(html).toContain("Siap Memulai Kuis?");
    expect(html).toContain("placeholder:text-slate-600");
    expect(html).toContain("focus-visible:outline-2");
  });

  it("renders ReviewScreen with back-to-summary and phase deep-link actions", () => {
    const html = renderToString(
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <ReviewScreen
            answers={[
              {
                questionId: 1,
                phaseId: "planning",
                selectedOptionId: "b",
                isCorrect: true,
              },
            ]}
            onBackToSummary={() => {}}
            onRetry={() => {}}
            onFocusPhase={() => {}}
          />
        </MotionConfig>
      </LazyMotion>
    );
    expect(html).toContain("Review Pembahasan");
    expect(html).toContain("Kembali ke Ringkasan");
    expect(html).toContain("Coba Lagi");
    expect(html).toContain("Lihat materi fase ini");
  });

  it("menampilkan Global Linear Progress Bar dan label X/7 Fase di Navbar", () => {
    const html = renderToString(<App />);
    expect(html).toContain("Progres Belajar");
    expect(html).toContain("0 / 7 Fase");
    expect(html).toContain('role="progressbar"');
    expect(html).toContain("aria-valuenow");
    expect(html).toContain("aria-valuemin=\"0\"");
    expect(html).toContain("aria-valuemax=\"100\"");
  });

  it("mematikan aria-label progress bar yang sesuai", () => {
    const html = renderToString(<App />);
    expect(html).toContain('aria-label="Progres belajar 0 dari 7 fase"');
  });

  it("hides full solution & green highlight before user reveals key on wrong answer", () => {
    const q = quizQuestions[0];
    const wrongOptionId = q.options.find((opt) => opt.id !== q.correctOptionId)!.id;

    const hiddenHtml = renderToString(
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <OptionButton
            optionId={q.correctOptionId}
            text="Kunci"
            selected={false}
            answered
            isCorrect
            revealCorrect={false}
          />
          <FeedbackCard
            question={q}
            selectedOptionId={wrongOptionId}
            isCorrect={false}
            showSolution={false}
            onRevealSolution={() => {}}
          />
        </MotionConfig>
      </LazyMotion>
    );

    expect(hiddenHtml).not.toContain("bg-emerald-50");
    expect(hiddenHtml).toContain("Lihat kunci &amp; pembahasan");
    expect(hiddenHtml).not.toContain("Pembahasan jawaban benar");
    expect(hiddenHtml).toContain('role="status"');
    expect(hiddenHtml).toContain('aria-live="polite"');

    const revealedHtml = renderToString(
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <FeedbackCard
            question={q}
            selectedOptionId={wrongOptionId}
            isCorrect={false}
            showSolution
          />
        </MotionConfig>
      </LazyMotion>
    );

    expect(revealedHtml).toContain("Pembahasan jawaban benar");
  });
});
