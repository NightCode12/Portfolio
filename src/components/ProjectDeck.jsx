import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "../data/projects";
import ShotViewer from "./ShotViewer";
import { glideTo } from "../hooks/useSmoothAnchors";
import { onOpenProject, openProject } from "../lib/openProject";
import "../styles/project-deck.css";

import quikskopeThumb from "../assets/image/thumbs/quikskope.webp";
import seleneThumb from "../assets/image/thumbs/selene-brain.webp";
import wmsThumb from "../assets/image/thumbs/wms.webp";
import zahgaThumb from "../assets/image/thumbs/zahga.webp";
import harnessThumb from "../assets/image/thumbs/harness-togo.webp";
import qsv2Thumb from "../assets/image/thumbs/quikskopeV2.webp";
import nflThumb from "../assets/image/thumbs/nflPicks.webp";

/* ==========================================================================
   Project deck: every project as a star-chart card, fanned out like a
   hand. The next project waits on the LEFT, so moving forward (the ›
   arrow, the right-arrow key, a swipe to the right, or autoplay) turns
   the whole fan to the right. The deck deals itself forward every few
   seconds; hovering it holds the deck still, and the card under the
   pointer rises out of the fan as if you were picking it.

   Two variants:
   - "link" (About): clicking a card takes you to it in Projects: the
     page glides down to that section, which plays the card and opens
     its write-up (see lib/openProject.js).
   - "showcase" (Projects): clicking a card plays it: it rises out of
     the hand, then glides to the left, and its write-up opens beside it.
     The rest of the hand stays in play, sunk so only its top shows;
     turning it (arrows, keys, swipes, clicking another card) swaps the
     played card and the write-up. The write-up has its own picture
     viewer, which opens the shots full screen (ShotViewer). ✕ (or Esc)
     puts the card back and the hand rises again.

   Built to stay smooth: only transform and opacity ever animate (no
   filters, no animated shadows), every card is its own GPU layer, and the
   cards are memoised so hovering or pausing never re-renders them.
   ========================================================================== */

/* Small cover images for the cards (the full screenshots open in the
   shot viewer). A project without one shows its initials. */
const THUMBS = {
  quikskope: quikskopeThumb,
  "selene-brain": seleneThumb,
  wms: wmsThumb,
  zahga: zahgaThumb,
  "harness-togo": harnessThumb,
  quikskopeV2: qsv2Thumb,
  nflPicks: nflThumb,
};

/* Copies of every screenshot, named <project id>-<index>.webp: 640px for
   the showcase panel's viewer, 200px for the filmstrips. The full-size
   image is only fetched when a shot is opened full screen. */
const GALLERY = import.meta.glob("../assets/image/thumbs/gallery/*.webp", {
  eager: true,
  import: "default",
});
const MINI = import.meta.glob("../assets/image/thumbs/mini/*.webp", {
  eager: true,
  import: "default",
});
const galleryOf = (project) =>
  project.images.map((full, n) => {
    const thumb = GALLERY[`../assets/image/thumbs/gallery/${project.id}-${n}.webp`] ?? full;
    return { full, thumb, mini: MINI[`../assets/image/thumbs/mini/${project.id}-${n}.webp`] ?? thumb };
  });

/* Fetch and decode the panel's shots ahead of time (≈350 KB in all), once
   the deck is on screen and the browser is idle, so opening a project
   never stalls a frame decoding its pictures. Kept referenced so the
   decoded images stay cached. */
let warmed = null;
const warmShots = () => {
  if (warmed) return;
  warmed = [];
  const urls = projects.flatMap((p) => galleryOf(p).flatMap((s) => [s.thumb, s.mini]));
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
  idle(() => {
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      img.decode?.().catch(() => {});
      warmed.push(img);
    });
  });
};

const COUNT = projects.length;
const VISIBLE = 2; // cards shown either side of the front one
const DWELL = 3200; // ms each card stays at the front
const SWIPE = 40; // px
const PER_PAGE = 8; // cards on the table at once (Spread)
const PAGES = Math.ceil(COUNT / PER_PAGE);

const pad = (n) => String(n).padStart(2, "0");

/* Signed distance from the front card, wrapping around the deck. */
const offsetOf = (i, active) => {
  let k = (((i - active) % COUNT) + COUNT) % COUNT;
  if (k > COUNT / 2) k -= COUNT;
  return k;
};

const initialsOf = (title) =>
  title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/* Stack names as the brands write them; anything else in title case. */
const NAMES = { n8n: "n8n", "react.js": "React", "next.js": "Next.js", js: "JS", css: "CSS", ai: "AI", twillio: "Twilio" };
const tidy = (tech) =>
  NAMES[tech.toLowerCase()] ?? tech.replace(/\b\w/g, (c) => c.toUpperCase());

const linkLabel = (project) => {
  if (project.link) return "Live site";
  if (project.download) return "PDF overview";
  return null;
};

const Card = memo(function Card({ project, index, k, spread, pg, opensAll, footer, onPick }) {
  const kc = Math.max(-VISIBLE - 1, Math.min(VISIBLE + 1, k));
  const ak = Math.abs(kc);
  /* Spread out on the table, every card on the page shows and none
     leads; pg is how many pages away the card's own page is. */
  const hidden = spread ? pg !== 0 : Math.abs(k) > VISIBLE;
  const slot = index % PER_PAGE; // its place on its page
  const active = !spread && k === 0;
  const thumb = THUMBS[project.id];
  const stack = project.stack.slice(0, 3).map(tidy).join(" · ");
  const more = project.stack.length - 3;
  const shots = project.images.length;
  const link = linkLabel(project);

  return (
    <button
      type="button"
      className={`deck-card${active ? " is-active" : ""}${hidden ? " is-hidden" : ""}`}
      /* --k is mirrored: later cards sit to the left of the front one. */
      /* --n and the spread's cells (4 across on wide screens, 2 on
         upright ones) place the card when the hand is laid out. */
      style={{
        "--k": -kc,
        "--ak": ak,
        "--n": slot,
        "--pg": pg,
        "--c4": slot % 4,
        "--r4": Math.floor(slot / 4),
        "--c2": slot % 2,
        "--r2": Math.floor(slot / 2),
        zIndex: 10 - ak,
      }}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      aria-label={active || spread || opensAll ? `Open ${project.title}` : `Show ${project.title}`}
      onClick={() => onPick(index)}
    >
      <span className="deck-card__lift">
        <span className="deck-card__face">
          <span className="deck-card__corner deck-card__corner--tl" />
          <span className="deck-card__corner deck-card__corner--tr" />
          <span className="deck-card__corner deck-card__corner--bl" />
          <span className="deck-card__corner deck-card__corner--br" />

          <span className="deck-card__top">
            <span>No. {pad(index + 1)}</span>
            <span className="deck-card__sign">{"\u264F\uFE0E"}</span>
          </span>

          <span className="deck-card__window">
            {thumb ? (
              <img src={thumb} alt="" width="560" height="300" decoding="async" draggable="false" />
            ) : (
              <span className="deck-card__initials">{initialsOf(project.title)}</span>
            )}
            <span className="deck-card__reticle" />
          </span>

          <span className="deck-card__date">{project.date}</span>
          <span className="deck-card__title">{project.title}</span>

          <span className="deck-card__stats">
            <span className="deck-card__stat">
              <span className="deck-card__label">Stack</span>
              <span className="deck-card__value">
                {stack}
                {more > 0 && <span className="deck-card__more"> +{more}</span>}
              </span>
            </span>
            {shots > 0 && (
              <span className="deck-card__stat deck-card__stat--gallery">
                <span className="deck-card__label">Gallery</span>
                <span className="deck-card__value">
                  {pad(shots)} {shots === 1 ? "shot" : "shots"}
                </span>
              </span>
            )}
            {link && (
              <span className="deck-card__stat">
                <span className="deck-card__label">Link</span>
                <span className="deck-card__value">{link}</span>
              </span>
            )}
          </span>

          <span className="deck-card__foot">
            <span>{active || spread ? footer : "Scorpius deck"}</span>
            <span>
              {pad(index + 1)} / {pad(COUNT)}
            </span>
          </span>
        </span>
        {/* Darkens the cards further back; fades, never filters. */}
        <span className="deck-card__shade" />
      </span>
    </button>
  );
});

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

const Close = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

const Expand = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

/* The gallery: the current shot large, with its own ‹ ›, and a column
   of every shot beside it. Clicking the large shot opens it full screen. */
function Shots({ shots, n, setShot, tab, onExpand }) {
  const total = shots.length;

  if (!total) {
    return <p className="deck-shots__none">Screenshots coming soon</p>;
  }

  const step = (d) => setShot((n + d + total) % total);

  return (
    <div className="deck-shots">
      <div className="deck-shots__frame">
        <button
          type="button"
          className="deck-shots__view"
          onClick={() => onExpand(n)}
          tabIndex={tab}
          aria-label={`View screenshot ${n + 1} of ${total} full screen`}
        >
          <img key={shots[n].thumb} src={shots[n].thumb} alt="" decoding="async" draggable="false" />
          <span className="deck-shots__reticle" />
          <span className="deck-shots__expand">
            <Expand />
            Full screen
          </span>
        </button>

        {total > 1 && (
          <span className="deck-shots__nav">
            <button type="button" onClick={() => step(-1)} tabIndex={tab} aria-label="Previous screenshot">
              <Chevron />
            </button>
            <button type="button" onClick={() => step(1)} tabIndex={tab} aria-label="Next screenshot">
              <Chevron flip />
            </button>
          </span>
        )}
      </div>

      <div className="deck-shots__strip">
        {shots.map((s, i) => (
          <button
            type="button"
            key={s.thumb}
            className={`deck-shots__thumb${i === n ? " is-current" : ""}`}
            onClick={() => setShot(i)}
            tabIndex={tab}
            aria-label={`Show screenshot ${i + 1} of ${total}`}
            aria-current={i === n || undefined}
          >
            <img src={s.mini} alt="" decoding="async" draggable="false" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* A section heading inside the panel: a mono label, a rule, and an
   optional note on the right. */
const Section = ({ label, note, children, className = "" }) => (
  <section className={`deck-detail__section ${className}`}>
    <h4 className="deck-detail__label">
      <span>{label}</span>
      {note}
    </h4>
    {children}
  </section>
);

/* The write-up beside the played card (showcase variant): a header with
   the title and the project's link, then Overview and Built with on the
   left and the Gallery on the right. */
function Detail({ project, index, shown, shot, setShot, onClose, onExpand }) {
  const link = linkLabel(project);
  const tab = shown ? 0 : -1;
  const shots = galleryOf(project);
  const n = Math.min(shot, Math.max(0, shots.length - 1));

  return (
    <aside className={`deck-detail${shown ? " is-shown" : ""}`} aria-hidden={!shown} aria-label={`${project.title} details`}>
      <button type="button" className="deck-detail__close" onClick={onClose} tabIndex={tab} aria-label="Close project details">
        <Close />
      </button>

      {/* Keyed, so each project's write-up plays its entrance afresh. */}
      <div className="deck-detail__inner" key={project.id}>
        <header className="deck-detail__head">
          <div className="deck-detail__heading">
            <p className="deck-detail__meta">
              <span>No. {pad(index + 1)}</span>
              <span>{project.date}</span>
              {link && <span>{link}</span>}
            </p>
            <h3 className="deck-detail__title">{project.title}</h3>
          </div>

          {(project.link || project.download) && (
            <div className="deck-detail__actions">
              {project.link && (
                <a className="btn btn--primary deck-detail__btn" href={project.link} target="_blank" rel="noreferrer" tabIndex={tab}>
                  Visit live site ↗
                </a>
              )}
              {project.download && (
                <a className="btn btn--primary deck-detail__btn" href={project.download} download={project.downloadName} tabIndex={tab}>
                  Download overview ↓
                </a>
              )}
            </div>
          )}
        </header>

        <div className="deck-detail__body">
          <div className="deck-detail__col">
            <Section label="Overview">
              {project.desc ? (
                <p className="deck-detail__desc">{project.desc}</p>
              ) : (
                <p className="deck-detail__desc is-empty">Write-up coming soon.</p>
              )}
            </Section>

            <Section label="Built with" className="deck-detail__section--stack">
              <span className="deck-detail__tags">
                {project.stack.map((tech) => (
                  <span key={tech}>{tidy(tech)}</span>
                ))}
              </span>
            </Section>
          </div>

          <Section
            label="Gallery"
            className="deck-detail__section--shots"
            note={
              shots.length > 0 && (
                <span className="deck-detail__count">
                  {pad(n + 1)} <span>/ {pad(shots.length)}</span>
                </span>
              )
            }
          >
            <Shots shots={shots} n={n} setShot={setShot} tab={tab} onExpand={onExpand} />
          </Section>
        </div>
      </div>
    </aside>
  );
}

/* view (showcase): "deck", the fanned hand, or "spread", every card laid
   out face up on the table; onView asks the owner to change it. */
export default function ProjectDeck({ variant = "link", view = "deck", onView }) {
  const showcase = variant === "showcase";
  const spread = showcase && view === "spread";
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false); // pointer over / focus inside
  const [inView, setInView] = useState(false);
  const [modal, setModal] = useState(null); // showcase: shot viewer { id, start }
  const [info, setInfo] = useState(false); // showcase: write-up open
  const [shotOf, setShotOf] = useState({ id: null, n: 0 }); // showcase: shot in the panel
  const rootRef = useRef(null);
  const touchRest = useRef(0);
  const activeRef = useRef(active);
  const drag = useRef({ x: 0, swiped: false });
  const spreadRef = useRef(spread);

  const [page, setPage] = useState(0); // Spread: the page on the table
  const turnPage = useCallback((step) => setPage((p) => Math.min(PAGES - 1, Math.max(0, p + step))), []);

  /* Laying the hand out on the table puts away any open write-up. */
  const [prevSpread, setPrevSpread] = useState(spread);
  if (spread !== prevSpread) {
    setPrevSpread(spread);
    if (spread) {
      setInfo(false);
      setPage(Math.floor(active / PER_PAGE)); // open on the front card's page
    }
  }

  useEffect(() => {
    spreadRef.current = spread;
  }, [spread]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => () => clearTimeout(touchRest.current), []);

  const go = useCallback((step) => setActive((a) => (a + step + COUNT) % COUNT), []);

  const closeInfo = useCallback(() => setInfo(false), []);
  const closeModal = useCallback(() => setModal(null), []);

  /* Stable, so the memoised cards never re-render for it. */
  const onPick = useCallback(
    (i) => {
      if (drag.current.swiped) return;
      if (showcase) {
        /* From the table, picking a card gathers the hand and plays it. */
        if (spreadRef.current) {
          onView?.("deck");
          /* The table is taller than the screen; bring the section's top
             back into view, where the played card and its write-up land. */
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          rootRef.current?.closest("section")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
        setActive(i);
        setInfo(true);
        return;
      }
      openProject(projects[i].id); // About: read it in Projects
    },
    [showcase, onView],
  );

  /* Projects answers "open this project" from the About deck: glide the
     page to this section, then (once it has arrived, so the move is seen)
     gather the hand if it's spread out, and play the card. */
  useEffect(() => {
    if (!showcase) return undefined;
    return onOpenProject((id) => {
      const i = projects.findIndex((p) => p.id === id);
      const section = rootRef.current?.closest("section");
      if (i < 0 || !section) return;
      if (section.id) history.pushState(null, "", `#${section.id}`);
      glideTo(section, () => {
        if (spreadRef.current) onView?.("deck");
        setActive(i);
        setInfo(true);
      });
    });
  }, [showcase, onView]);

  /* Esc closes the write-up (but not while the gallery is open over it). */
  useEffect(() => {
    if (!info) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !document.querySelector(".modal, .shot-viewer")) closeInfo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info, closeInfo]);

  /* Touch has no hover, so a tap holds the deck for a few seconds
     instead; a tap can then never land on the same moment as an
     automatic turn and skip a card. */
  const onRootPointerDown = (e) => {
    if (e.pointerType === "mouse") return;
    clearTimeout(touchRest.current);
    setHeld(true);
  };
  const onRootPointerUp = (e) => {
    if (e.pointerType === "mouse") return;
    clearTimeout(touchRest.current);
    touchRest.current = setTimeout(() => setHeld(false), 4000);
  };

  /* Only deal while the deck is on screen. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Autoplay: the next card glides to the front after DWELL ms. Any
     change (a click, a hover, scrolling away) restarts the wait. */
  const playing = inView && !held && !modal && !info && !spread;

  useEffect(() => {
    if (showcase && inView) warmShots();
  }, [showcase, inView]);
  useEffect(() => {
    if (!playing) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setTimeout(() => go(1), DWELL);
    return () => clearTimeout(t);
  }, [playing, active, go]);

  const onKeyDown = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    if (spread) turnPage(step);
    else go(step);
  };

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, swiped: false };
  };

  const onPointerUp = (e) => {
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > SWIPE) {
      drag.current.swiped = true;
      if (spread) turnPage(dx < 0 ? 1 : -1); // the table pages like a book
      else go(dx > 0 ? 1 : -1); // drag right: the fan turns right, like ›
    }
  };

  const current = projects[active];
  const open = modal ? projects.find((p) => p.id === modal.id) : null;
  const footer = showcase ? (info ? "Now reading" : "Click to read") : "Click to view";
  const onPage = Math.min(COUNT, PER_PAGE); // the most cards on one page
  const paged = spread && PAGES > 1;

  /* The panel's shot belongs to one project; turning the deck starts the
     next project at its first shot. */
  const shot = shotOf.id === current.id ? shotOf.n : 0;
  const setShot = useCallback((n) => setShotOf({ id: projects[activeRef.current].id, n }), []);

  return (
    <div
      ref={rootRef}
      className={`project-deck project-deck--${variant}${playing ? " is-playing" : ""}${
        info ? " is-info" : ""
      }${spread ? " is-spread" : ""}${paged ? " has-pages" : ""}`}
      style={showcase ? { "--rows4": Math.ceil(onPage / 4), "--rows2": Math.ceil(onPage / 2) } : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerDown={onRootPointerDown}
      onPointerUp={onRootPointerUp}
      onPointerCancel={onRootPointerUp}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
      }}
    >
      <div
        className="project-deck__stage"
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {projects.map((project, i) => (
          <Card
            key={project.id}
            project={project}
            index={i}
            k={offsetOf(i, active)}
            spread={spread}
            opensAll={!showcase}
            pg={spread ? Math.floor(i / PER_PAGE) - page : 0}
            footer={footer}
            onPick={onPick}
          />
        ))}

        {showcase && (
          <Detail
            project={current}
            index={active}
            shown={info}
            shot={shot}
            setShot={setShot}
            onClose={closeInfo}
            onExpand={(n) => setModal({ id: current.id, start: n })}
          />
        )}
      </div>

      <button
        type="button"
        className="project-deck__arrow"
        onClick={() => (spread ? turnPage(-1) : go(-1))}
        aria-label={spread ? "Previous page" : "Previous project"}
        tabIndex={spread && !paged ? -1 : 0}
        disabled={paged && page === 0}
      >
        <Chevron />
      </button>

      <div className="project-deck__status" aria-live="polite">
        {spread ? (
          <>
            <span className="project-deck__count">
              {paged ? (
                <>
                  Page {pad(page + 1)} <span>/ {pad(PAGES)}</span>
                </>
              ) : (
                <>
                  {pad(COUNT)} <span>on the table</span>
                </>
              )}
            </span>
            <span className="project-deck__current">Pick a card to read it</span>
          </>
        ) : (
          <>
            <span className="project-deck__count">
              {pad(active + 1)} <span>/ {pad(COUNT)}</span>
            </span>
            <span className="project-deck__current">{current.title}</span>
          </>
        )}
        {/* Fills while the front card waits its turn; resets on hold. */}
        <span className="project-deck__timer" aria-hidden="true">
          <span key={`${active}-${playing}`} style={{ "--dwell": `${DWELL}ms` }} />
        </span>
      </div>

      <button
        type="button"
        className="project-deck__arrow"
        onClick={() => (spread ? turnPage(1) : go(1))}
        aria-label={spread ? "Next page" : "Next project"}
        tabIndex={spread && !paged ? -1 : 0}
        disabled={paged && page === PAGES - 1}
      >
        <Chevron flip />
      </button>

      {open &&
        createPortal(
          <ShotViewer
            title={open.title}
            number={projects.indexOf(open) + 1}
            shots={galleryOf(open)}
            start={modal.start}
            onIndex={setShot}
            onClose={closeModal}
          />,
          document.body,
        )}
    </div>
  );
}
