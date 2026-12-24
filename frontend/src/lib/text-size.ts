/** Reading size for the working area, kept on the device. */
export const TEXT_SIZES = [
  { zoom: "1", label: "set.normal" },
  { zoom: "1.15", label: "set.large" },
  { zoom: "1.3", label: "set.huge" },
];
const KEY = "mendx_text_zoom";

export function readTextSize(): string {
  try {
    const saved = localStorage.getItem(KEY);
    return TEXT_SIZES.some((s) => s.zoom === saved) ? (saved as string) : "1";
  } catch {
    return "1";
  }
}

export function applyTextSize(zoom: string) {
  document.documentElement.style.setProperty("--mx-zoom", zoom);
}

export function saveTextSize(zoom: string) {
  applyTextSize(zoom);
  try {
    localStorage.setItem(KEY, zoom);
  } catch {
    /* storage blocked: applies to this visit only */
  }
}
