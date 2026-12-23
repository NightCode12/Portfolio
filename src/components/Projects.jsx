import { useState } from "react";
import { projects } from "../data/projects";
import ProjectDeck from "./ProjectDeck";
import "../styles/projects.css";

/* ==========================================================================
   Projects — the hero's language again (observatory line, heavy capitals,
   the atlas grid), with the whole body given to the deck: the hand of
   project cards sits at the bottom centre, and playing a card brings up
   its write-up beside it (ProjectDeck, "showcase" variant). A switch in
   the top line lays the hand out on the table instead (every card face
   up, in rows) and gathers it back.
   ========================================================================== */

/* Three fanned cards. */
const DeckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="9" y="4" width="7" height="11" rx="1" transform="rotate(-18 12.5 19)" />
      <rect x="9" y="4" width="7" height="11" rx="1" transform="rotate(18 12.5 19)" />
      <rect x="9" y="3" width="7" height="11" rx="1" />
    </g>
  </svg>
);

/* Cards laid out in rows. */
const SpreadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3.5" width="5" height="7.5" rx="0.8" />
      <rect x="9.5" y="3.5" width="5" height="7.5" rx="0.8" />
      <rect x="16" y="3.5" width="5" height="7.5" rx="0.8" />
      <rect x="3" y="13" width="5" height="7.5" rx="0.8" />
      <rect x="9.5" y="13" width="5" height="7.5" rx="0.8" />
      <rect x="16" y="13" width="5" height="7.5" rx="0.8" />
    </g>
  </svg>
);

const VIEWS = [
  { id: "deck", label: "Deck", icon: <DeckIcon /> },
  { id: "spread", label: "Spread", icon: <SpreadIcon /> },
];

const Projects = () => {
  const [view, setView] = useState("deck");

  return (
    <section className="section works" id="projects">
      <div className="works__grid-bg" aria-hidden="true" />

      <div className="works__inner">
        <div className="works__meta" data-reveal="fade">
          <span>04 · Projects</span>

          <div className="works__tools">
            <span className="works__tally">
              {projects.length} projects {view === "deck" ? "in the hand" : "on the table"}
            </span>

            <div className="works__switch" role="group" aria-label="Project layout">
              {VIEWS.map(({ id, label, icon }) => (
                <button
                  key={id}
                  type="button"
                  className={view === id ? "is-on" : undefined}
                  aria-pressed={view === id}
                  onClick={() => setView(id)}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <header className="works__head">
          <div>
            <p className="works__eyebrow" data-reveal="fade">
              Projects
            </p>
            <h2 className="works__title" data-reveal="up" style={{ "--d": "60ms" }}>
              Selected <span>work</span>
            </h2>
          </div>
          <p className="works__lead" data-reveal="up" style={{ "--d": "120ms" }}>
            UI builds, automation tools and platforms. Pick a card to play it and read the
            story behind it, or lay the whole hand out on the table.
          </p>
        </header>

        <div className="works__deck">
          <ProjectDeck variant="showcase" view={view} onView={setView} />
        </div>
      </div>
    </section>
  );
};

export default Projects;
