// Slide-out tool switcher. Lists every tool plus Home. Links are plain anchors
// because tools live in separate Vercel zones — switching is a full navigation
// to another same-origin path (/chord, /diatonic, …). `current` highlights the
// active tool. Controlled via `open` / `onClose`.
import { useEffect, useState } from "react";
import { TOOLS, HOME_PATH, BRAND, KOFI } from "../tools.js";
import { useWakeLock } from "../useWakeLock.js";
import { startSync } from "../sync/client.js";
import { SyncStatus, SyncHeldNote } from "./SyncStatus.jsx";
import { updateApp } from "../update.js";
import { useTextSize } from "../useTextSize.js";

// Share the toolbox: native share sheet where available (iOS/Android), else copy
// the link to the clipboard with a brief confirmation.
function shareToolbox(setCopied) {
  const url = window.location.origin + "/";
  const data = { title: BRAND, text: `${BRAND} — a free toolbox of guitar trainers.`, url };
  if (navigator.share) {
    navigator.share(data).catch(() => {});
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }
}

export function ToolDrawer({ open, onClose, current }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  // The drawer is rendered by AppHeader whether it is open or not — only a CSS
  // class changes — so it is the shared component that stays mounted for the
  // life of the page. That makes it the right owner of a lock that has to
  // outlive the menu being closed.
  const wake = useWakeLock();
  // Text size is also on every Settings tab; here it is one tap from anywhere,
  // the launcher included. Both controls stay in step (useTextSize).
  const [textSize, setTextSize] = useTextSize();
  const large = textSize === "large";
  // Same reasoning starts sync here: the drawer is on every page, for the life
  // of the page. startSync() is idempotent.
  useEffect(() => { startSync(); }, []);
  // Close on Escape; lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <>
    <SyncHeldNote />
    <div className={`fw-drawer-root${open ? " is-open" : ""}`} aria-hidden={!open}>
      <div className="fw-drawer-overlay" onClick={onClose} />
      <nav className="fw-drawer" aria-label="Tools">
        <div className="fw-drawer-head">
          <a className="fw-drawer-title" href="/" aria-label={`${BRAND} home`}>{BRAND}</a>
          <button className="fw-drawer-close" onClick={onClose} aria-label="Close menu">
            ✕
          </button>
        </div>
        <SyncStatus />
        <ul className="fw-drawer-list">
          {TOOLS.map((t) => {
            const active = t.key === current;
            return (
              <li key={t.key}>
                <a
                  className={`fw-drawer-item${active ? " is-active" : ""}`}
                  href={t.path}
                  aria-current={active ? "page" : undefined}
                  style={{ "--accent": t.accent }}
                >
                  <span className="fw-drawer-emoji" aria-hidden="true">
                    {t.emoji}
                  </span>
                  <span className="fw-drawer-name">{t.name}</span>
                </a>
              </li>
            );
          })}
          <li className="fw-drawer-sep" />
          <li>
            <a className="fw-drawer-item" href={HOME_PATH}>
              <span className="fw-drawer-emoji" aria-hidden="true">
                🏠
              </span>
              <span className="fw-drawer-name">All tools</span>
            </a>
          </li>
        </ul>
        <div className="fw-drawer-foot">
          {/* Hidden entirely where the API is missing — a toggle that silently
              does nothing is worse than no toggle. That is the pre-18.4
              installed-PWA case on iOS. */}
          {wake.supported && (
            <button
              className={`fw-drawer-wake${wake.enabled ? " is-on" : ""}`}
              onClick={wake.toggle}
              aria-pressed={wake.enabled}
              aria-label="Keep the screen awake while practising"
            >
              {wake.enabled ? "☀ Screen stays on" : "☾ Keep screen on"}
            </button>
          )}
          <button
            className={`fw-drawer-wake${large ? " is-on" : ""}`}
            onClick={() => setTextSize(large ? "standard" : "large")}
            aria-pressed={large}
            aria-label="Larger text in every trainer"
          >
            {large ? "Aa Large text: on" : "Aa Larger text"}
          </button>
          <button
            className="fw-drawer-update"
            onClick={() => updateApp(setBusy)}
            disabled={busy}
            aria-label="Update the app to the latest version"
          >
            {busy ? "↻ Updating…" : "↻ Update app"}
          </button>
          <button
            className="fw-drawer-share"
            onClick={() => shareToolbox(setCopied)}
            aria-label="Share Fretworks with others"
          >
            {copied ? "✓ Link copied" : "↗ Share toolbox"}
          </button>
          <a
            className="fw-drawer-kofi"
            href={KOFI}
            target="_blank"
            rel="noopener noreferrer"
          >
            ☕ Support on Ko-fi
          </a>
        </div>
      </nav>
    </div>
    </>
  );
}
