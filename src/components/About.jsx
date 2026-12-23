import { aboutTags, highlights, profile } from "../data/site";
import { projects } from "../data/projects";
import ProjectDeck from "./ProjectDeck";
import "../styles/about.css";

/* The role, split for the two-line title: "Front-End Developer" /
   "& Automation Builder". */
const [rolePrimary, roleSecondary] = profile.role.split(" & ");

const About = () => (
  <section className="section about" id="about">
    <div className="about__grid-bg" aria-hidden="true" />

    <div className="about__inner">
      {/* Same observatory line as the hero */}
      <div className="about__meta" data-reveal="fade">
        <span>02 · About me</span>
        <span>{projects.length} projects in the deck</span>
      </div>

      <div className="about__layout">
        <div className="about__text">
          <p className="about__eyebrow" data-reveal="fade">
            About me
          </p>
          <h2 className="about__title" data-reveal="up" style={{ "--d": "60ms" }}>
            {rolePrimary}
            {roleSecondary && <span>&amp; {roleSecondary}</span>}
          </h2>

          <p className="about__lead" data-reveal="up" style={{ "--d": "120ms" }}>
            I craft modern, responsive interfaces and build smart workflows that
            remove manual work: clean UI, fast performance, and automations that
            connect apps and data without friction.
          </p>
          <p className="about__body" data-reveal="up" style={{ "--d": "160ms" }}>
            I work across React-based front-end projects and automation tools like
            n8n and Zapier to design systems that are both beautiful and efficient.
            From UI polish to multi-app integrations, I build experiences that help
            teams move faster.
          </p>

          <ol className="about__list">
            {highlights.map((item, i) => (
              <li
                className="about__item"
                key={item}
                data-reveal="left"
                style={{ "--d": `${200 + i * 80}ms` }}
              >
                <span className="about__num">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>

          <div className="about__foot" data-reveal="up" style={{ "--d": "460ms" }}>
            <p className="about__location">
              Based in {profile.location} · working with teams anywhere
            </p>
            <div className="about__tags">
              {aboutTags.map((tag) => (
                <span className="about__tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="about__deck" data-reveal="fade" style={{ "--d": "200ms" }}>
          <ProjectDeck />
        </div>
      </div>
    </div>
  </section>
);

export default About;
