import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiMessageSquare } from "react-icons/fi";
import resumeData from "../../utils/resumeData";
import SpotlightCard from "../../components/reactbits/SpotlightCard";
import { Reveal, SectionHead, Tilt } from "../parts";
import { useSpot } from "./Glance";

const EASE = [0.22, 1, 0.36, 1];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "profile", label: "Recommendations" },
  { id: "post", label: "Shout-outs" },
];

// How many cards show before "Show all" — keeps the first impression to one
// screenful instead of a wall of 11 long quotes.
const PAGE_SIZE = 6;
// A first paragraph past this length still gets clamped + a "Read full
// quote" button even when there's only one paragraph to begin with.
const CLAMP_CHARS = 220;

function RecCard({ t, SPOT }) {
  const paras = t.quote.split("\n\n").filter(Boolean);
  const hasMore = paras.length > 1 || paras[0].length > CLAMP_CHARS;
  const [open, setOpen] = useState(false);

  return (
    <Tilt max={3} glare>
      <SpotlightCard {...SPOT} className="rec-card" style={{ ...SPOT.style, padding: 24 }}>
        <FiMessageSquare className="rec-mark" size={20} aria-hidden="true" />
        <p className={`rec-quote${hasMore && !open ? " is-clamped" : ""}`}>{paras[0]}</p>
        <AnimatePresence initial={false}>
          {open && paras.length > 1 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{ overflow: "hidden" }}
            >
              {paras.slice(1).map((p, i) => (
                <p className="rec-quote" key={i}>{p}</p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {hasMore && (
          <button type="button" className="rec-more cursor-target" data-cursor-label={open ? "collapse" : "expand"} onClick={() => setOpen((v) => !v)}>
            {open ? "Show less" : "Read full quote"}
          </button>
        )}
        <div className="rec-foot">
          <div style={{ minWidth: 0 }}>
            <div className="rec-author">{t.author}</div>
            <div className="rec-role">{t.title}</div>
          </div>
          {t.url && (
            <a
              href={t.url}
              target="_blank"
              rel="noreferrer"
              className="rec-link cursor-target"
              data-cursor-label={t.type === "post" ? "see post" : "see profile"}
              aria-label={`Open ${t.author}'s ${t.type === "post" ? "LinkedIn post" : "LinkedIn profile"}`}
            >
              <FiArrowUpRight size={14} />
            </a>
          )}
        </div>
      </SpotlightCard>
    </Tilt>
  );
}

export function Testimonials() {
  const SPOT = useSpot();
  const all = resumeData.testimonials ?? [];
  const [filter, setFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const filtered = useMemo(() => (filter === "all" ? all : all.filter((t) => t.type === filter)), [all, filter]);
  const items = showAll ? filtered : filtered.slice(0, PAGE_SIZE);
  const hidden = filtered.length - items.length;

  if (!all.length) return null;

  return (
    <section className="sec" id="recommendations">
      <div className="wrap">
        <SectionHead
          eyebrow="Recommendations"
          title="People I've worked with,"
          accent="in their own words."
          lead="Unedited LinkedIn recommendations and shout-outs from managers, mentors and teammates — click through to read them on LinkedIn."
        />

        <Reveal className="rec-filters" delay={0.1}>
          {FILTERS.map((f) => {
            const count = f.id === "all" ? all.length : all.filter((t) => t.type === f.id).length;
            if (f.id !== "all" && count === 0) return null;
            return (
              <button
                key={f.id}
                type="button"
                className={`rec-filter cursor-target${filter === f.id ? " is-on" : ""}`}
                onClick={() => {
                  setFilter(f.id);
                  setShowAll(false);
                }}
              >
                {f.label} <span className="rec-filter-count">{count}</span>
              </button>
            );
          })}
        </Reveal>

        <div className="rec-grid">
          <AnimatePresence initial={false}>
            {items.map((t, i) => (
              <motion.div
                key={`${t.author}-${t.title}`}
                className="rec-grid-item"
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: (i % 6) * 0.04 } }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <RecCard t={t} SPOT={SPOT} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {(hidden > 0 || showAll) && filtered.length > PAGE_SIZE && (
          <button type="button" className="btn btn-ghost rec-show-all cursor-target" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer" : `Show all ${filtered.length}`}
          </button>
        )}
      </div>
    </section>
  );
}
