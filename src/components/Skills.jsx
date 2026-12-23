import { skillGroups } from "../data/skills";
import { projects } from "../data/projects";
import "../styles/skills.css";

/* ==========================================================================
   Skills — a star catalogue, in the hero's language: each group is a class
   panel, each tool a catalogue entry with its code, its mark in the theme's
   ink, its focus, and one ◆ for every project whose stack lists it.
   Nothing here is a made-up proficiency score.
   ========================================================================== */

const CLASSES = {
  frontend: { numeral: "I", code: "FE" },
  automation: { numeral: "II", code: "AU" },
  platform: { numeral: "III", code: "BE" },
  design: { numeral: "IV", code: "DS" },
};

/* How each tool is spelled in the project stacks. */
const ALIASES = {
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
  JavaScript: ["js", "javascript"],
  React: ["react", "react.js", "reactjs"],
  "Next.js": ["next", "next.js", "nextjs"],
  ChatGPT: ["chatgpt", "openai"],
  "VS Code": ["vs code", "vscode"],
};

const usedIn = (name) => {
  const names = ALIASES[name] ?? [name.toLowerCase()];
  return projects.filter((p) => p.stack.some((tech) => names.includes(tech.trim().toLowerCase())))
    .length;
};

const pad = (n) => String(n).padStart(2, "0");
const toolCount = skillGroups.reduce((n, group) => n + group.skills.length, 0);

const Skills = () => (
  <section className="section skills" id="skills">
    <div className="skills__grid-bg" aria-hidden="true" />

    <div className="skills__inner">
      {/* Same observatory line as the hero and About */}
      <div className="skills__meta" data-reveal="fade">
        <span>03 · Skills</span>
        <span>
          {toolCount} tools · {skillGroups.length} classes
        </span>
      </div>

      <header className="skills__head">
        <div>
          <p className="skills__eyebrow" data-reveal="fade">
            Skills
          </p>
          <h2 className="skills__title" data-reveal="up" style={{ "--d": "60ms" }}>
            Toolstack <span>&amp; focus</span>
          </h2>
        </div>
        <p className="skills__lead" data-reveal="up" style={{ "--d": "120ms" }}>
          A balanced toolkit for clean front-end delivery and smart automation, catalogued
          the way an atlas lists its stars.
        </p>
      </header>

      <div className="skills__catalogue">
        {skillGroups.map((group, g) => {
          const cls = CLASSES[group.key] ?? { numeral: String(g + 1), code: group.key.slice(0, 2).toUpperCase() };
          return (
            <section
              className="skills__class"
              key={group.key}
              data-reveal="up"
              style={{ "--d": `${160 + g * 80}ms` }}
              aria-labelledby={`skills-${group.key}`}
            >
              <span className="skills__corner skills__corner--tl" aria-hidden="true" />
              <span className="skills__corner skills__corner--tr" aria-hidden="true" />
              <span className="skills__corner skills__corner--bl" aria-hidden="true" />
              <span className="skills__corner skills__corner--br" aria-hidden="true" />

              <header className="skills__class-head">
                <span className="skills__class-no">Class {cls.numeral}</span>
                <span className="skills__class-count" aria-label={`${group.skills.length} tools`}>
                  {pad(group.skills.length)}
                </span>
                <h3 className="skills__class-name" id={`skills-${group.key}`}>
                  {group.label}
                </h3>
                <p className="skills__class-blurb">{group.blurb}</p>
              </header>

              <ul className="skills__list">
                {group.skills.map((skill, i) => {
                  const count = usedIn(skill.name);
                  return (
                    <li className="skills__entry" key={skill.name}>
                      <span className="skills__code">
                        {cls.code}-{pad(i + 1)}
                      </span>
                      <span className="skills__icon" style={{ "--icon": `url("${skill.icon}")` }} aria-hidden="true" />
                      <span className="skills__text">
                        <span className="skills__name">{skill.name}</span>
                        <span className="skills__focus">{skill.level}</span>
                      </span>
                      {count > 0 && (
                        <span
                          className="skills__used"
                          title={`Used in ${count} of ${projects.length} projects`}
                          aria-label={`Used in ${count} of ${projects.length} projects`}
                        >
                          {Array.from({ length: count }, (_, n) => (
                            <span key={n} />
                          ))}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <p className="skills__legend">
        <span className="skills__legend-pip" aria-hidden="true" /> One shipped project whose stack
        lists the tool · {projects.length} projects in all
      </p>
    </div>
  </section>
);

export default Skills;
