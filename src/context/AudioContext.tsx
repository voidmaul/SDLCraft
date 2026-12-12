import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  bindAudioUnlockListeners,
  createAudioContext,
  playCorrect as playCorrectFn,
  playWrong as playWrongFn,
  playPop as playPopFn,
  playChime as playChimeFn,
  playStreak as playStreakFn,
  type AudioCtxRef,
} from "../utils/audio";
import { AudioContext, type AudioContextType } from "./audioContextDef";

export function AudioProvider({ children }: { children: React.ReactNode }) {
  // Audio default MATI. Pengguna harus pernah mengaktifkannya secara eksplisit
  // (tersimpan sebagai sdlc_audio_enabled = "true") agar suara diputar.
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem("sdlc_audio_enabled") !== "true";
    } catch {
      return true;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);
  // Ref menjadi sumber kebenaran saat pemutaran audio, sehingga fungsi play
  // tetap stabil (tidak dibuat ulang setiap kali state `muted` berubah).
  const mutedRef = useRef(muted);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (!ctxRef.current) {
      try {
        ctxRef.current = createAudioContext();
      } catch {
        // Browser tanpa dukungan Web Audio: biarkan audio nonaktif.
      }
    }
    return ctxRef.current;
  }, []);

  useEffect(() => {
    return bindAudioUnlockListeners(window, () =>
      Boolean(ensureAudioContext()),
    );
  }, [ensureAudioContext]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    if (!next) {
      // Pastikan audio aktif juga saat pengguna membuka mute lewat keyboard.
      ensureAudioContext();
    }
    try {
      // Simpan status "enabled" (kebalikan muted) agar default tetap mute
      // sampai pengguna benar-benar mengaktifkan audio.
      localStorage.setItem("sdlc_audio_enabled", String(!next));
    } catch {
      // ignore storage errors
    }
    setMuted(next);
  }, [ensureAudioContext]);

  const getRef = useCallback(
    (): AudioCtxRef => ({
      ctx: mutedRef.current ? ctxRef.current : ensureAudioContext(),
      muted: mutedRef.current,
    }),
    [ensureAudioContext],
  );

  const playCorrect = useCallback(() => playCorrectFn(getRef()), [getRef]);
  const playWrong = useCallback(() => playWrongFn(getRef()), [getRef]);
  const playPop = useCallback(() => playPopFn(getRef()), [getRef]);
  const playChime = useCallback(() => playChimeFn(getRef()), [getRef]);
  const playStreak = useCallback(() => playStreakFn(getRef()), [getRef]);

  // Hanya `muted` yang berubah seiring render; fungsi play tetap referensi sama,
  // sehingga konsumen (mis. useCallback di QuizSection) tidak ikut invalidasi.
  const value = useMemo<AudioContextType>(
    () => ({
      muted,
      toggleMute,
      playCorrect,
      playWrong,
      playPop,
      playChime,
      playStreak,
    }),
    [muted, toggleMute, playCorrect, playWrong, playPop, playChime, playStreak],
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}
