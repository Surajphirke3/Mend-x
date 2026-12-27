"use client";

/** Which repair steps were ticked off, kept on this device for the last 30 questions. */
const KEY = "mendx_ticks";
export interface Ticks {
  /** Steps ticked, per answer in the conversation. */
  done: Record<number, number[]>;
  /** Number of steps in the latest answer that has steps. */
  total: number;
  last: number;
}
const read = (): Record<string, Ticks> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
};
export const getTicks = (conv: string): Ticks => read()[conv] ?? { done: {}, total: 0, last: 0 };
export function saveTicks(conv: string, value: Ticks) {
  const all = read();
  delete all[conv];
  all[conv] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-30))));
  } catch {}
}
