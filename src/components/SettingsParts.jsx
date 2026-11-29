// The pieces every trainer's Settings tab is made of, in the standard order
// (Zak, Nov 2026):
//
//   <SupportBanner/>        the big red "Buy me a coffee" — always first
//   …the app's own settings…
//   <TextSizeSetting/>      Standard / Large, for the whole toolbox
//   …progress: backup, reset…
//   <DevTools>…</DevTools>  debug readouts and resets, closed by default
//   <AboutCard/>            build stamp and "↻ Update app"
//
// Shared so the banner, the text size control and the About card are the same
// in every trainer, and a change to one is a change to all.
import { useState } from "react";
import { KOFI, BRAND, MAKER } from "../tools.js";
import { TEXT_SIZES } from "../textSize.js";
import { useTextSize } from "../useTextSize.js";
import { updateApp } from "../update.js";

// The Ko-fi banner Zak likes, exactly as Altered and the scale trainers had it.
export function SupportBanner({ style }) {
  return (
    <a className="fw-support" href={KOFI} target="_blank" rel="noopener noreferrer" style={style}>
      <span className="fw-support-cup" aria-hidden="true">☕</span> Buy me a coffee
    </a>
  );
}

export function SettingsCard({ label, children, style, className = "" }) {
  return (
    <section className={`fw-set-card${className ? " " + className : ""}`} style={style}>
      {label ? <div className="fw-set-label">{label}</div> : null}
      {children}
    </section>
  );
}

export function TextSizeSetting({ accent = "var(--accent)", ink = "#0b0b16", style }) {
  const [size, setSize] = useTextSize();
  return (
    <SettingsCard label="Text size" style={{ "--seg-accent": accent, "--seg-ink": ink, ...style }}>
      <div className="fw-seg" role="radiogroup" aria-label="Text size">
        {TEXT_SIZES.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={size === s.id}
            className={`fw-seg-btn${size === s.id ? " is-on" : ""}`} onClick={() => setSize(s.id)}>
            <span className="fw-seg-aa" style={{ fontSize: s.id === "large" ? 19 : 15 }} aria-hidden="true">Aa</span>
            {s.label}
          </button>
        ))}
      </div>
      <div className="fw-set-note">
        Large makes the text — and the buttons with it — about 15% bigger in every {BRAND} trainer.
        Signed in, it follows you to your other devices.
      </div>
    </SettingsCard>
  );
}

export function DevTools({ title = "Developer tools", children }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="fw-set-card fw-dev">
      <button type="button" className="fw-dev-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{title}</span>
        <span className="fw-dev-state">{open ? "Hide ▴" : "Show ▾"}</span>
      </button>
      {open ? <div className="fw-dev-body">{children}</div> : null}
    </section>
  );
}

export function AboutCard({ buildId, accent = "var(--accent)", ink = "#0b0b16" }) {
  const [busy, setBusy] = useState(false);
  return (
    <SettingsCard label="About this app">
      <div className="fw-about-row">
        <div className="fw-about-text">
          Installed and works offline. Tap Update to load the newest version when one is out.
          {buildId ? <div className="fw-about-build">Build {buildId}</div> : null}
        </div>
        <button type="button" className="fw-about-update" disabled={busy} onClick={() => updateApp(setBusy)}
          style={{ "--seg-accent": accent, "--seg-ink": ink }}>
          {busy ? "↻ Updating…" : "↻ Update"}
        </button>
      </div>
      <div className="fw-about-by">Part of {BRAND}, made by {MAKER}.</div>
    </SettingsCard>
  );
}
