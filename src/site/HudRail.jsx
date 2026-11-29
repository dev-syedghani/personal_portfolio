import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

/**
 * A HUD-style telemetry rail docked to the right edge: a vertical scan line
 * that fills with scroll progress, plus a tick per section (click to jump).
 * Desktop-only chrome — site.css hides it below ~1100px, where the dock
 * already covers section navigation and a second nav would just be clutter.
 */
const SECTION_LABELS = {
  top: "Home",
  about: "About",
  work: "Work",
  expertise: "Expertise",
  skills: "Toolbox",
  experience: "Experience",
  github: "Activity",
  games: "Playground",
  recommendations: "Recommendations",
  contact: "Contact",
};

export function HudRail({ sections, active, onJump }) {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const progress = reduced ? scrollYProgress : smooth;
  const [pct, setPct] = useState(0);
  const lastPct = useRef(0);
  // The spring fires a "change" event every settle frame while easing, not
  // just when the rounded percentage actually moves — re-rendering on every
  // one of those is wasted work on a low-end machine, so bail out here
  // unless the displayed number would actually change.
  useMotionValueEvent(progress, "change", (v) => {
    const next = Math.round(Math.min(1, Math.max(0, v)) * 100);
    if (next === lastPct.current) return;
    lastPct.current = next;
    setPct(next);
  });

  return (
    <div className="hud-rail">
      <span className="hud-rail-pct mono">{String(pct).padStart(2, "0")}%</span>
      <div className="hud-rail-track">
        <motion.div className="hud-rail-fill" style={{ scaleY: progress }} aria-hidden="true" />
        {sections.map((id, i) => (
          <button
            key={id}
            type="button"
            className={`hud-rail-tick cursor-target${active === id ? " is-on" : ""}`}
            style={{ top: `${(i / (sections.length - 1)) * 100}%` }}
            onClick={onJump(id)}
            data-cursor-label={SECTION_LABELS[id] ?? id}
            aria-label={`Jump to ${SECTION_LABELS[id] ?? id}`}
          >
            <span className="hud-rail-label mono" aria-hidden="true">{SECTION_LABELS[id] ?? id}</span>
          </button>
        ))}
      </div>
      <span className="hud-rail-pct mono hud-rail-end" aria-hidden="true">SCROLL</span>
    </div>
  );
}
