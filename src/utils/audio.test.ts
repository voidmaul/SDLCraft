import { describe, expect, it, vi } from "vitest";
import { bindAudioUnlockListeners, playCorrect, playPop } from "./audio";

function createEventTargetMock() {
  const listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
  return {
    addEventListener: vi.fn((type: string, fn: EventListenerOrEventListenerObject) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    }),
    removeEventListener: vi.fn((type: string, fn: EventListenerOrEventListenerObject) => {
      listeners.get(type)?.delete(fn);
    }),
    emit(type: string) {
      listeners.get(type)?.forEach((fn) => {
        if (typeof fn === "function") fn({ type } as Event);
      });
    },
    count(type: string) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

describe("bindAudioUnlockListeners", () => {
  it("mengaktifkan audio via keydown untuk pengguna keyboard-only dan melepas kedua listener", () => {
    const target = createEventTargetMock();
    const onUnlock = vi.fn(() => true);

    bindAudioUnlockListeners(target, onUnlock);

    expect(target.count("pointerdown")).toBe(1);
    expect(target.count("keydown")).toBe(1);

    target.emit("keydown");

    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(target.count("pointerdown")).toBe(0);
    expect(target.count("keydown")).toBe(0);
  });

  it("mengaktifkan audio via pointerdown dan melepas kedua listener", () => {
    const target = createEventTargetMock();
    const onUnlock = vi.fn(() => true);

    bindAudioUnlockListeners(target, onUnlock);
    target.emit("pointerdown");

    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(target.count("pointerdown")).toBe(0);
    expect(target.count("keydown")).toBe(0);
  });

  it("tetap menjaga listener jika inisialisasi belum berhasil, lalu bersih saat cleanup", () => {
    const target = createEventTargetMock();
    const onUnlock = vi.fn(() => false);

    const cleanup = bindAudioUnlockListeners(target, onUnlock);
    target.emit("keydown");

    expect(target.count("pointerdown")).toBe(1);
    expect(target.count("keydown")).toBe(1);

    cleanup();
    expect(target.count("pointerdown")).toBe(0);
    expect(target.count("keydown")).toBe(0);
  });
});

describe("audio synthesizer playback", () => {
  it("tidak memutar suara saat muted atau ctx null", () => {
    const createOscillator = vi.fn();
    const ctx = { createOscillator } as unknown as AudioContext;

    playPop({ ctx, muted: true });
    playCorrect({ ctx: null, muted: false });

    expect(createOscillator).not.toHaveBeenCalled();
  });

  it("melakukan resume pada AudioContext suspended dan menjadwalkan oscillator", async () => {
    const osc = {
      connect: vi.fn(),
      type: "sine" as OscillatorType,
      frequency: { setValueAtTime: vi.fn() },
      start: vi.fn(),
      stop: vi.fn(),
    };
    const gainNode = {
      connect: vi.fn(),
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
    };
    const resume = vi.fn(() => Promise.reject(new Error("blocked")));
    const ctx = {
      state: "suspended",
      currentTime: 0,
      destination: {},
      resume,
      createOscillator: vi.fn(() => osc),
      createGain: vi.fn(() => gainNode),
    } as unknown as AudioContext;

    expect(() => playPop({ ctx, muted: false })).not.toThrow();
    expect(resume).toHaveBeenCalledTimes(1);
    expect(osc.start).toHaveBeenCalledTimes(1);
    expect(osc.stop).toHaveBeenCalledTimes(1);

    // Pastikan promise rejection dari resume() sudah tertangani tanpa unhandled rejection
    await Promise.resolve();
  });
});
