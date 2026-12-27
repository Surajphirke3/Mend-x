/** Text size for the app pages (0 normal, 1 large, 2 largest), kept on this device. */
const KEY = "mendx_text_size";
export const TEXT_SIZE_EVENT = "mendx-text-size";
export function getTextSize(): number {
  try {
    const n = Number(localStorage.getItem(KEY));
    return n === 1 || n === 2 ? n : 0;
  } catch {
    return 0;
  }
}
export function setTextSize(n: number) {
  try {
    localStorage.setItem(KEY, String(n));
  } catch {}
  window.dispatchEvent(new CustomEvent(TEXT_SIZE_EVENT, { detail: n }));
}
