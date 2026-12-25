import { useEffect, useRef, useState } from "react";
import { profile } from "../data/site";
import { useClock } from "../hooks/useClock";
import "../styles/contact.css";

/* ==========================================================================
   Contact — the last page of the atlas: a big call to write, and a channel
   panel with how to reach me, where I am, my local time and whether I'm
   free for work. Together with the footer it fills one screen.
   ========================================================================== */

/* Its own component, so the per-second tick re-renders only the time. */
function LocalTime() {
  const time = useClock();
  return <span className="contact__time">{time || "--:--:--"} PHT</span>;
}

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const channels = [
    {
      code: "CH-01",
      label: "Email",
      value: (
        <a className="contact__value contact__value--link" href={`mailto:${profile.email}`}>
          {profile.email}
          <span className="contact__arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      ),
    },
    { code: "CH-02", label: "Location", value: <span className="contact__value">{profile.location}</span> },
    { code: "CH-03", label: "Local time", value: <span className="contact__value"><LocalTime /></span> },
    profile.available && {
      code: "CH-04",
      label: "For work",
      value: (
        <span className="contact__value contact__value--status">
          <span className="contact__dot" aria-hidden="true" />
          Available
        </span>
      ),
    },
  ].filter(Boolean);

  return (
    <section className="section contact" id="contact">
      <div className="contact__grid-bg" aria-hidden="true" />

      <div className="contact__inner">
        {/* Same observatory line as the other sections */}
        <div className="contact__meta" data-reveal="fade">
          <span>06 · Contact</span>
          <span>End of the atlas</span>
        </div>

        <div className="contact__body">
          <div className="contact__pitch">
            <p className="contact__eyebrow" data-reveal="fade">
              Contact
            </p>
            <h2 className="contact__title" data-reveal="up" style={{ "--d": "60ms" }}>
              Let&apos;s work <span>together</span>
            </h2>
            <p className="contact__lead" data-reveal="up" style={{ "--d": "120ms" }}>
              I&apos;m open for front-end projects and workflow automation. Tell me what
              you&apos;re building and I&apos;ll get back to you quickly.
            </p>
            <div className="contact__cta" data-reveal="up" style={{ "--d": "180ms" }}>
              <a className="btn btn--primary" href={`mailto:${profile.email}`}>
                Email me <span className="btn__arrow">→</span>
              </a>
              <button type="button" className="btn btn--ghost" onClick={copyEmail}>
                {copied ? "Copied ✓" : "Copy email"}
              </button>
              <span className="contact__sr" aria-live="polite">
                {copied ? "Email address copied" : ""}
              </span>
            </div>
          </div>

          <aside className="contact__panel" data-reveal="up" style={{ "--d": "220ms" }} aria-label="Ways to reach me">
            <span className="contact__corner contact__corner--tl" aria-hidden="true" />
            <span className="contact__corner contact__corner--tr" aria-hidden="true" />
            <span className="contact__corner contact__corner--bl" aria-hidden="true" />
            <span className="contact__corner contact__corner--br" aria-hidden="true" />

            <header className="contact__panel-head">
              <span>Channels</span>
              <span>{String(channels.length).padStart(2, "0")}</span>
            </header>

            <dl className="contact__list">
              {channels.map((ch) => (
                <div className="contact__row" key={ch.code}>
                  <span className="contact__code" aria-hidden="true">
                    {ch.code}
                  </span>
                  <dt className="contact__label">{ch.label}</dt>
                  <dd>{ch.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default Contact;
