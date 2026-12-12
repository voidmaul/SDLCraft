import { afterEach, describe, expect, it, vi } from "vitest";
import { drawStar, generateStoryBadge } from "./canvasBadge";

interface RecordedCall {
  op: string;
  args: unknown[];
  letterSpacing: string;
}

function createMockContext() {
  const calls: RecordedCall[] = [];
  let currentLetterSpacing = "0px";

  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "start" as CanvasTextAlign,
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetY: 0,
    get letterSpacing() {
      return currentLetterSpacing;
    },
    set letterSpacing(value: string) {
      currentLetterSpacing = value;
    },
    beginPath: vi.fn(() => calls.push({ op: "beginPath", args: [], letterSpacing: currentLetterSpacing })),
    closePath: vi.fn(() => calls.push({ op: "closePath", args: [], letterSpacing: currentLetterSpacing })),
    moveTo: vi.fn((x: number, y: number) =>
      calls.push({ op: "moveTo", args: [x, y], letterSpacing: currentLetterSpacing })
    ),
    lineTo: vi.fn((x: number, y: number) =>
      calls.push({ op: "lineTo", args: [x, y], letterSpacing: currentLetterSpacing })
    ),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn((text: string, x: number, y: number) =>
      calls.push({ op: "fillText", args: [text, x, y], letterSpacing: currentLetterSpacing })
    ),
    measureText: vi.fn((text: string) => {
      calls.push({ op: "measureText", args: [text], letterSpacing: currentLetterSpacing });
      return { width: text.length * 14 };
    }),
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    calls,
  };
}

describe("canvasBadge", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("drawStar memulai dan menutup jalur tepat di puncak bintang (tanpa mutasi pusat)", () => {
    const { ctx, calls } = createMockContext();
    const cx = 540;
    const cy = 806;
    const outerR = 16;
    const innerR = 8;

    drawStar(ctx, cx, cy, 5, outerR, innerR);

    const moveCalls = calls.filter((c) => c.op === "moveTo");
    const lineCalls = calls.filter((c) => c.op === "lineTo");

    expect(moveCalls).toHaveLength(1);
    expect(moveCalls[0].args[0]).toBeCloseTo(cx, 5);
    expect(moveCalls[0].args[1]).toBeCloseTo(cy - outerR, 5);

    // 5 spikes * 2 vertices (outer + inner) + 1 closing lineTo back to top spike = 11
    expect(lineCalls).toHaveLength(11);
    const lastLine = lineCalls[lineCalls.length - 1];
    expect(lastLine.args[0]).toBeCloseTo(cx, 5);
    expect(lastLine.args[1]).toBeCloseTo(cy - outerR, 5);
  });

  it("generateStoryBadge mereset letterSpacing sebelum mengukur skor dan judul", () => {
    const { ctx, calls } = createMockContext();
    const click = vi.fn();
    const remove = vi.fn();
    const link = { href: "", download: "", click, remove };
    const appendChild = vi.fn();

    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
      toDataURL: vi.fn(() => "data:image/png;base64,stub"),
    };

    vi.stubGlobal("document", {
      createElement: vi.fn((tag: string) => (tag === "canvas" ? canvas : link)),
      body: { appendChild },
    });

    generateStoryBadge(
      "Budi / Santoso",
      90,
      "Lead Solution Architect · Distinguished",
      10,
      11,
      "Penguasaan arsitektur tingkat tinggi"
    );

    const scoreMeasure = calls.find((c) => c.op === "measureText" && c.args[0] === "90%");
    const scoreDraw = calls.find((c) => c.op === "fillText" && c.args[0] === "90%");
    expect(scoreMeasure?.letterSpacing).toBe("0px");
    expect(scoreDraw?.letterSpacing).toBe("0px");

    const titleMeasure = calls.find(
      (c) => c.op === "measureText" && c.args[0] === "LEAD SOLUTION ARCHITECT · DISTINGUISHED"
    );
    const titleDraw = calls.find(
      (c) => c.op === "fillText" && c.args[0] === "LEAD SOLUTION ARCHITECT · DISTINGUISHED"
    );
    expect(titleMeasure?.letterSpacing).toBe("1px");
    expect(titleDraw?.letterSpacing).toBe("1px");

    // Sub-tier ikut tercetak pada badge unduhan.
    expect(
      calls.some(
        (c) =>
          c.op === "fillText" &&
          c.args[0] === "PENGUASAAN ARSITEKTUR TINGKAT TINGGI"
      )
    ).toBe(true);

    expect(link.download).toBe("SDLC-Badge-Budi___Santoso.png");
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(click).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("generateStoryBadge aman bila context 2D tidak tersedia", () => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => null),
      toDataURL: vi.fn(),
    };
    vi.stubGlobal("document", {
      createElement: vi.fn(() => canvas),
    });

    expect(() =>
      generateStoryBadge("Peserta", 75, "System Analyst", 8, 11)
    ).not.toThrow();
    expect(canvas.toDataURL).not.toHaveBeenCalled();
  });
});
