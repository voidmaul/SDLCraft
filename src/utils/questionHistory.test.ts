import { describe, it, expect, beforeEach } from "vitest";
import {
  loadQuestionHistory,
  recordQuestionAttempt,
  getQuestionsNeedingReview,
  saveQuestionHistory,
  setItem,
  removeItem,
  STORAGE_KEYS,
} from "./progressStorage";

beforeEach(() => {
  removeItem(STORAGE_KEYS.QUESTION_HISTORY);
});

describe("spaced repetition history", () => {
  it("mencatat percobaan salah: wrongCount naik, mastery reset, lastWrongAt terisi", () => {
    const history = recordQuestionAttempt(4, false);
    const entry = history["4"];
    expect(entry.attempts).toBe(1);
    expect(entry.wrongCount).toBe(1);
    expect(entry.masteryStreak).toBe(0);
    expect(typeof entry.lastWrongAt).toBe("number");
    expect(loadQuestionHistory()["4"]).toEqual(entry);
  });

  it("masteryStreak naik saat benar dan soal keluar dari daftar ulang setelah 2x", () => {
    recordQuestionAttempt(7, false);
    expect(getQuestionsNeedingReview(loadQuestionHistory())).toContain(7);
    recordQuestionAttempt(7, true);
    expect(getQuestionsNeedingReview(loadQuestionHistory())).toContain(7);
    recordQuestionAttempt(7, true);
    expect(getQuestionsNeedingReview(loadQuestionHistory())).not.toContain(7);
    expect(loadQuestionHistory()["7"].masteryStreak).toBe(2);
  });

  it("jawaban salah kembali mereset masteryStreak", () => {
    recordQuestionAttempt(9, false);
    recordQuestionAttempt(9, true);
    recordQuestionAttempt(9, false);
    const entry = loadQuestionHistory()["9"];
    expect(entry.masteryStreak).toBe(0);
    expect(entry.wrongCount).toBe(2);
    expect(entry.attempts).toBe(3);
  });

  it("memprioritaskan soal dengan mastery terendah lalu salah terbanyak", () => {
    recordQuestionAttempt(1, false);
    recordQuestionAttempt(2, false);
    recordQuestionAttempt(2, false);
    recordQuestionAttempt(3, false);
    recordQuestionAttempt(3, true);
    const order = getQuestionsNeedingReview(loadQuestionHistory());
    expect(order[0]).toBe(2); // mastery 0, wrongCount 2
    expect(order).toContain(1);
    expect(order).toContain(3);
    expect(order.indexOf(3)).toBeGreaterThan(order.indexOf(1));
  });

  it("mengabaikan data rusak / bentuk tidak valid", () => {
    setItem(STORAGE_KEYS.QUESTION_HISTORY, "{bukan json");
    expect(loadQuestionHistory()).toEqual({});
    saveQuestionHistory({
      "5": { attempts: 1, wrongCount: 1, lastWrongAt: 123, masteryStreak: 0 },
    });
    expect(loadQuestionHistory()["5"].wrongCount).toBe(1);
  });
});
