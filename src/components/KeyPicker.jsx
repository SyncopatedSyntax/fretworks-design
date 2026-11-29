// The key picker every trainer uses (Zak, Nov 2026: "make the key picker
// consistent"). It is the look four of them already shared — one row of twelve
// equal buttons, the chosen one filled — made into one component so the others
// can't drift from it again. Size is unchanged; it grows with the Large text
// setting like everything else (textSize.js).
//
//   keys       12 names (index = value), or [{ value, label }] for a subset
//   value      the chosen key's value
//   onChange   called with a value
//   accent     fill for the chosen key (each app keeps its own colour)
//   ink        text on that fill
//   isDisabled value → true to grey a key out (a transposer with no shape there)
//   mark       value → a small superscript (e.g. "*" for the original root)
//
// Names are shown with real ♯ and ♭ (C# → C♯, Eb → E♭); the app's own spelling
// choice (C♯ or D♭) is kept.
import { prettyKey } from "../textSize.js";

export function KeyPicker({ keys, value, onChange, accent = "var(--accent)", ink = "#0b0b16", isDisabled, mark, label = "Key", className = "", style }) {
  const items = keys.map((k, i) => (k && typeof k === "object" ? k : { value: i, label: k }));
  return (
    <div className={`fw-keys${className ? " " + className : ""}`} role="radiogroup" aria-label={label}
      style={{ "--key-accent": accent, "--key-ink": ink, ...style }}>
      {items.map((k) => {
        const on = k.value === value;
        const off = !!isDisabled?.(k.value);
        const m = mark?.(k.value);
        return (
          <button key={k.value} type="button" role="radio" aria-checked={on} disabled={off}
            className={`fw-key${on ? " is-on" : ""}`} onClick={() => { if (!off) onChange(k.value); }}>
            {prettyKey(k.label)}{m ? <sup className="fw-key-mark">{m}</sup> : null}
          </button>
        );
      })}
    </div>
  );
}
