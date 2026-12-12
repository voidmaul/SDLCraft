import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import OnboardingModal from "./OnboardingModal";
import { storage } from "../utils/progressStorage";

describe("OnboardingModal render smoke test (REQ-UX-01)", () => {
  it("renders 4-slide FTUE modal pada kunjungan pertama", () => {
    const html = renderToString(<OnboardingModal />);

    // Modal dan judul peluncur
    expect(html).toContain("Panduan Singkat");
    expect(html).toContain("1 / 4");
    expect(html).toContain("Panduan Singkat 1/4");

    // Slide aktif ke-1 ditampilkan (bahasa Indonesia)
    expect(html).toContain("Navigasi Roadmap 7 Fase");
    expect(html).toContain("Klik setiap kartu fase dari Planning hingga Maintenance");

    // Tombol aksi pada slide aktif (slide 1)
    expect(html).toContain("Lewati Tutorial");
    expect(html).toContain("Sebelumnya");
    expect(html).toContain("Lanjut");

    // Step indicator dots (4 titik, slide 1 aktif)
    expect(html).toMatch(/aria-current="step"/);

    // Dialog accessibility
    expect(html).toContain('role="dialog"');
    expect(html).toContain("aria-modal");
  });

  it("tidak render modal saat sdlc_onboarding_done sudah \"true\"", () => {
    // Simulasi pengguna sudah menyelesaikan / melewati tutorial.
    storage.setItem("sdlc_onboarding_done", "true");

    const html = renderToString(<OnboardingModal />);
    expect(html).toBe("");
  });
});
