import { afterEach, describe, expect, it, vi } from "vitest";
import { observeLazySections } from "./sectionObserver";

describe("observeLazySections", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("tidak membuat MutationObserver jika seluruh section sudah ada di DOM", () => {
    const elements: Record<string, Element> = {
      roadmap: {} as Element,
      comparison: {} as Element,
      quiz: {} as Element,
    };
    const observe = vi.fn();
    const intersectionObserver = { observe } as unknown as IntersectionObserver;
    const mutationConstructor = vi.fn();

    vi.stubGlobal("document", {
      getElementById: vi.fn((id: string) => elements[id] ?? null),
      querySelector: vi.fn(() => ({} as Node)),
      body: {} as Node,
    });
    vi.stubGlobal("MutationObserver", mutationConstructor);

    const cleanup = observeLazySections(
      ["roadmap", "comparison", "quiz"],
      intersectionObserver
    );

    expect(observe).toHaveBeenCalledTimes(3);
    expect(mutationConstructor).not.toHaveBeenCalled();
    expect(() => cleanup()).not.toThrow();
  });

  it("otomatis memutus MutationObserver begitu seluruh section lazy muncul", () => {
    const elements: Record<string, Element | null> = {
      roadmap: {} as Element,
      comparison: null,
      quiz: null,
    };
    const intersectionObserve = vi.fn();
    const intersectionObserver = {
      observe: intersectionObserve,
    } as unknown as IntersectionObserver;

    const mutationObserve = vi.fn();
    const mutationDisconnect = vi.fn();
    const callbacks: MutationCallback[] = [];

    class MockMutationObserver {
      constructor(cb: MutationCallback) {
        callbacks.push(cb);
      }
      observe = mutationObserve;
      disconnect = mutationDisconnect;
      takeRecords = vi.fn(() => []);
    }

    const mainNode = { nodeName: "MAIN" } as unknown as Node;
    vi.stubGlobal("document", {
      getElementById: vi.fn((id: string) => elements[id] ?? null),
      querySelector: vi.fn(() => mainNode),
      body: {} as Node,
    });
    vi.stubGlobal("MutationObserver", MockMutationObserver);

    observeLazySections(["roadmap", "comparison", "quiz"], intersectionObserver);

    expect(intersectionObserve).toHaveBeenCalledTimes(1);
    expect(mutationObserve).toHaveBeenCalledWith(mainNode, {
      childList: true,
      subtree: true,
    });
    expect(mutationDisconnect).not.toHaveBeenCalled();

    // Section kedua muncul (belum lengkap → observer masih aktif)
    elements.comparison = {} as Element;
    callbacks[0]([], {} as MutationObserver);
    expect(intersectionObserve).toHaveBeenCalledTimes(2);
    expect(mutationDisconnect).not.toHaveBeenCalled();

    // Section ketiga muncul (lengkap → langsung disconnect & tidak duplikat observe)
    elements.quiz = {} as Element;
    callbacks[0]([], {} as MutationObserver);
    expect(intersectionObserve).toHaveBeenCalledTimes(3);
    expect(mutationDisconnect).toHaveBeenCalledTimes(1);
  });

  it("memutus MutationObserver saat cleanup dipanggil sebelum seluruh section muncul", () => {
    const intersectionObserver = {
      observe: vi.fn(),
    } as unknown as IntersectionObserver;
    const mutationDisconnect = vi.fn();

    class MockMutationObserver {
      observe = vi.fn();
      disconnect = mutationDisconnect;
      takeRecords = vi.fn(() => []);
    }

    vi.stubGlobal("document", {
      getElementById: vi.fn(() => null),
      querySelector: vi.fn(() => null),
      body: {} as Node,
    });
    vi.stubGlobal("MutationObserver", MockMutationObserver);

    const cleanup = observeLazySections(
      ["roadmap", "comparison", "quiz"],
      intersectionObserver
    );

    expect(mutationDisconnect).not.toHaveBeenCalled();
    cleanup();
    expect(mutationDisconnect).toHaveBeenCalledTimes(1);
  });
});
