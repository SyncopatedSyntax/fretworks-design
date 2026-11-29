// Text size — one setting for the whole toolbox (Zak, Nov 2026: "an option to
// change the global setting of the text size to the larger size").
//
// It is a zoom, not a font-size change. Every trainer is styled with inline
// px values (thousands of them), so a root font-size would reach almost
// nothing. `zoom` on the content scales text AND buttons AND the key picker
// together — which is what Zak asked for (buttons grow only if the larger text
// needs them to; here they grow with it, in proportion) — and the layout
// reflows to fit: at 1.15 a 393px phone lays out like a 342px one.
//
// Where it applies is opt-in by class, so nothing that must not scale does
// (the header owns the safe-area inset; zooming it would scale the notch gap):
//   .fw-zoom        — a trainer's key bar and scroll area
//   .fw-app-shell   — Triad and Circle's <main>
//   .fw-tabbar      — the shared tab bar
// The stored value is applied by AppHeader/TopBar in a layout effect, so the
// first paint is already the right size.
//
// `fw_textsize` is a normal synced key (not device-only): set it once and it
// follows you to every trainer — including trainers added to the Home Screen
// on their own, which have separate storage and are joined up by signing in.

export const TEXT_SIZES = [
  { id: "standard", label: "Standard", zoom: 1 },
  { id: "large", label: "Large", zoom: 1.15 },
];
export const TEXT_SIZE_KEY = "fw_textsize";
const DEFAULT = "standard";

export const normTextSize = (v) => (TEXT_SIZES.some((s) => s.id === v) ? v : DEFAULT);
export const zoomFor = (id) => (TEXT_SIZES.find((s) => s.id === normTextSize(id)) || TEXT_SIZES[0]).zoom;

// Stored as JSON, like every other value in the toolbox (ProgressBackup and
// the sync engine both assume JSON).
export function readTextSize() {
  try {
    const raw = localStorage.getItem(TEXT_SIZE_KEY);
    return normTextSize(raw == null ? DEFAULT : JSON.parse(raw));
  } catch {
    return DEFAULT;
  }
}

export function applyTextSize(id) {
  if (typeof document === "undefined") return;
  const size = normTextSize(id);
  const root = document.documentElement;
  root.dataset.fwText = size;
  if (size === DEFAULT) root.style.removeProperty("--fw-zoom");
  else root.style.setProperty("--fw-zoom", String(zoomFor(size)));
}

const listeners = new Set();
export function setTextSize(id) {
  const size = normTextSize(id);
  try {
    if (size === DEFAULT) localStorage.removeItem(TEXT_SIZE_KEY);
    else localStorage.setItem(TEXT_SIZE_KEY, JSON.stringify(size));
  } catch { /* private mode: still applies for this page */ }
  applyTextSize(size);
  for (const fn of listeners) fn(size);
}
export function onTextSize(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Pretty key names for the key picker: C# → C♯, Eb → E♭. Already-pretty names
// pass through unchanged.
export const prettyKey = (s) => String(s).replace(/#/g, "♯").replace(/^([A-G])b/, "$1♭");
