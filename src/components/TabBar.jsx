// Unified tab bar for every trainer. Full-bleed bottom border; tabs are
// left-aligned at natural width and scroll horizontally when they overflow.
// The active tab is tinted with the tool's registry accent, so every app shares
// one structure while keeping a subtle per-tool identity.
//   tabs: [{ id, icon, label }]
import { useEffect, useRef, useState } from "react";
import { toolByKey } from "../tools.js";

export function TabBar({ toolKey, tabs, active, onChange, accent }) {
  const tint = accent || toolByKey(toolKey)?.accent || "var(--accent)";
  const innerRef = useRef(null);
  // Which edges have more tabs past them: "right", "left", "both" or "none".
  // The faded edge says "scroll for more" all the time; before, the last tab
  // was simply cut mid-word ("Wea…"), which read as a mistake. The one-time
  // nudge below stays: it shows the strip moving, the fade shows where to.
  const [fade, setFade] = useState("none");
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const l = el.scrollLeft > 2, r = max - el.scrollLeft > 2;
      setFade(l && r ? "both" : l ? "left" : r ? "right" : "none");
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    ro?.observe(el);
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); ro?.disconnect(); window.removeEventListener("resize", update); };
  }, [tabs.length]);

  // One-time scroll hint: if the tabs overflow, ease the strip forward and back
  // on mount so it's obvious the bar scrolls. A hand-driven rAF tween (rather
  // than scrollTo: "smooth") so the easing is identical everywhere. Skipped when
  // there is nothing to scroll, the user already scrolled, or reduced motion is set.
  // It also gives way the moment anything else moves the strip — a swipe, or a
  // tab scrolled into view — instead of dragging it back to the start.
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = setTimeout(() => {
      const overflow = el.scrollWidth - el.clientWidth;
      if (overflow <= 8 || el.scrollLeft > 4) return;
      const peek = Math.min(56, overflow);
      const FWD = 440, HOLD = 160, BACK = 520, END = FWD + HOLD + BACK;
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const t0 = performance.now();
      let last = el.scrollLeft;
      const tick = (now) => {
        if (Math.abs(el.scrollLeft - last) > 1) return;
        const e = now - t0;
        let x;
        if (e < FWD) x = peek * ease(e / FWD);
        else if (e < FWD + HOLD) x = peek;
        else if (e < END) x = peek * (1 - ease((e - FWD - HOLD) / BACK));
        else x = 0;
        el.scrollLeft = x;
        last = el.scrollLeft;
        if (e < END) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 600);
    return () => { clearTimeout(start); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="fw-tabbar" style={{ "--tab-accent": tint }}>
      <div className="fw-tabbar-inner" ref={innerRef} data-fade={fade}>
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`fw-tab${t.id === active ? " is-active" : ""}`}
            onClick={() => onChange(t.id)}
            aria-current={t.id === active ? "page" : undefined}
          >
            {t.icon ? <span className="fw-tab-icon" aria-hidden="true">{t.icon}</span> : null}
            <span className="fw-tab-label">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
