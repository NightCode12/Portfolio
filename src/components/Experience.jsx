import { useRef, useState } from "react";
import { experienceTabs } from "../data/experience";
import "../styles/experience.css";

/* ==========================================================================
   Experience — an observatory log, in the hero's language: one log per
   category (work, education, certificates), each entry a row with its code,
   its dates, a star on the rail, the role and where, and what was done.
   A star that is still burning ("Present") glows.
   ========================================================================== */

const CODES = { work: "W", education: "E", certificates: "C" };
const NOUNS = {
  work: ["role", "roles"],
  education: ["school", "schools"],
  certificates: ["certificate", "certificates"],
};

const pad = (n) => String(n).padStart(2, "0");
const isOngoing = (range) => /present/i.test(range);
const rows = Math.max(...experienceTabs.map((tab) => tab.items.length));

const tally = experienceTabs
  .map((tab) => {
    const [one, many] = NOUNS[tab.key] ?? [tab.label, tab.label];
    return `${tab.items.length} ${tab.items.length === 1 ? one : many}`;
  })
  .join(" · ");

const Experience = () => {
  const [active, setActive] = useState(experienceTabs[0].key);
  const tabRefs = useRef([]);
  const index = experienceTabs.findIndex((tab) => tab.key === active);
  const tab = experienceTabs[index];
  const code = CODES[tab.key] ?? tab.key.charAt(0).toUpperCase();

  /* Arrow keys walk the tabs, as a tablist should. */
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + experienceTabs.length) % experienceTabs.length;
    setActive(experienceTabs[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="section xp" id="experience">
      <div className="xp__grid-bg" aria-hidden="true" />

      <div className="xp__inner">
        {/* Same observatory line as the other sections */}
        <div className="xp__meta" data-reveal="fade">
          <span>05 · Experience</span>
          <span className="xp__tally">{tally}</span>
        </div>

        <header className="xp__head">
          <div>
            <p className="xp__eyebrow" data-reveal="fade">
              Experience
            </p>
            <h2 className="xp__title" data-reveal="up" style={{ "--d": "60ms" }}>
              Work <span>&amp; education</span>
            </h2>
          </div>
          <p className="xp__lead" data-reveal="up" style={{ "--d": "120ms" }}>
            A snapshot of my hands-on development journey and learning path, kept the way an
            observatory keeps its log.
          </p>
        </header>

        <div className="xp__bar" data-reveal="up" style={{ "--d": "160ms" }}>
          <div className="xp__switch" role="tablist" aria-label="Experience categories" onKeyDown={onKey}>
            {experienceTabs.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`xp-tab-${t.key}`}
                aria-selected={active === t.key}
                aria-controls="xp-log"
                tabIndex={active === t.key ? 0 : -1}
                className={active === t.key ? "is-on" : undefined}
                onClick={() => setActive(t.key)}
              >
                <span className="xp__switch-code" aria-hidden="true">
                  {CODES[t.key]}
                </span>
                {t.label}
                <span className="xp__switch-count">{pad(t.items.length)}</span>
              </button>
            ))}
          </div>
          <p className="xp__caption">
            Log · {tab.label} · Latest first
          </p>
        </div>

        <div
          className="xp__panel"
          id="xp-log"
          role="tabpanel"
          aria-labelledby={`xp-tab-${tab.key}`}
          data-reveal="up"
          style={{ "--d": "220ms", "--rows": rows }}
        >
          <span className="xp__corner xp__corner--tl" aria-hidden="true" />
          <span className="xp__corner xp__corner--tr" aria-hidden="true" />
          <span className="xp__corner xp__corner--bl" aria-hidden="true" />
          <span className="xp__corner xp__corner--br" aria-hidden="true" />

          {/* Remounting on `active` replays the entrance per tab. */}
          <ol className="xp__log" key={active}>
            {tab.items.map((item, i) => {
              const now = isOngoing(item.range);
              return (
                <li
                  className={`xp__entry${now ? " is-now" : ""}`}
                  key={`${item.title}-${item.company ?? ""}`}
                  style={{ "--i": i }}
                >
                  <span className="xp__code">
                    {code}-{pad(i + 1)}
                  </span>
                  <span className="xp__range">{item.range}</span>
                  <span className="xp__node" aria-hidden="true" />
                  <div className="xp__role">
                    <h3 className="xp__name">{item.title}</h3>
                    {item.company && <p className="xp__where">{item.company}</p>}
                  </div>
                  <p className="xp__details">{item.details}</p>
                  <span className="xp__status">{now ? "Now" : ""}</span>
                </li>
              );
            })}
          </ol>

          <p className="xp__end" aria-hidden="true">
            End of log · {pad(tab.items.length)} {tab.items.length === 1 ? "entry" : "entries"}
          </p>
        </div>

        <p className="xp__legend">
          <span className="xp__legend-pip is-now" aria-hidden="true" /> Still going
          <span className="xp__legend-pip" aria-hidden="true" /> Logged
        </p>
      </div>
    </section>
  );
};

export default Experience;
