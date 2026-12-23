import { useEffect, useRef } from "react";
import { heroStats, profile } from "../data/site";
import { heroTools } from "../data/tools";
import { useClock } from "../hooks/useClock";
import HeroSky from "./HeroSky";
import HeroCrosshair from "./HeroCrosshair";
import ScorpiusChart from "./ScorpiusChart";
import "../styles/hero.css";

/* Its own component, so the per-second tick re-renders only the time. */
function LocalTime() {
  const time = useClock();
  return time ? <span className="hero__meta-time"> · {time} PHT</span> : null;
}

const Hero = () => {
  const sectionRef = useRef(null);

  /* Once the hero scrolls away, its endless animations (the twinkling
     stars, the ticker) pause, so they cost nothing on the rest of the page. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-offscreen", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="section hero" id="hero" ref={sectionRef}>
      <HeroSky />
      <div className="hero__grid" aria-hidden="true" />
      {/* Right side: the constellation, with the stats in one row under it */}
      <div className="hero__figure">
        <ScorpiusChart />
        <dl className="hero__stats animate-rise" style={{ "--d": "440ms" }}>
          {heroStats.map((stat) => (
            <div className="hero__stat" key={stat.label}>
              <dt className="hero__stat-label">{stat.label}</dt>
              <dd className="hero__stat-value">{stat.value.padStart(2, "0")}</dd>
            </div>
          ))}
          {profile.available && (
            <div className="hero__stat hero__stat--status">
              <dt className="hero__stat-label">For work</dt>
              <dd className="hero__stat-value">
                <span className="hero__status-dot" />
                Available
              </dd>
            </div>
          )}
        </dl>
      </div>
      <HeroCrosshair />

      <div className="container hero__inner">
        {/* Observatory header: what this is, and where it's observed from */}
        <div className="hero__meta animate-rise" style={{ "--d": "40ms" }}>
          <span className="hero__meta-mid">Sign · Scorpius</span>
          <span>
            {profile.location}
            <LocalTime />
          </span>
        </div>

        <h1 className="hero__title">
          <span className="hero__hello animate-rise" style={{ "--d": "100ms" }}>
            Hi, I&apos;m
          </span>
          <span className="hero__name animate-rise" style={{ "--d": "160ms" }}>
            {profile.name}
          </span>
        </h1>

        <div className="hero__body">
          <p className="hero__role animate-rise" style={{ "--d": "260ms" }}>
            Front-End Developer
            <span> &amp; Automation Builder</span>
          </p>

          <div className="hero__pitch animate-rise" style={{ "--d": "340ms" }}>
            <p className="hero__subtitle">
              I build modern front-end experiences and automate workflows with
              tools like n8n and Zapier to save time and scale operations.
            </p>
            <div className="hero__cta">
              <a className="btn btn--primary" href="#projects">
                View projects <span className="btn__arrow">→</span>
              </a>
              <a className="btn btn--ghost" href="#contact">
                Let&apos;s talk
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom band: the tools, running */}
      <div className="hero__band animate-rise" style={{ "--d": "520ms" }}>
        <div className="container hero__band-inner">
          <div
            className="hero__ticker"
            role="img"
            aria-label={`Tools: ${heroTools.map((tool) => tool.name).join(", ")}`}
          >
            {/* The list runs twice so the loop is seamless. */}
            <div className="hero__ticker-track">
              {[...heroTools, ...heroTools].map((tool, i) => (
                <span className="hero__tool" key={`${tool.name}-${i}`}>
                  <span className="hero__tool-icon" style={{ "--icon": `url("${tool.icon}")` }} />
                  {tool.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
