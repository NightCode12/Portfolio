import { useEffect, useState } from "react";
import { navLinks, profile } from "../data/site";
import { useActiveSection } from "../hooks/useActiveSection";
import { useScrolled } from "../hooks/useScrolled";
import { setTheme, useTheme } from "../hooks/useTheme";
import ScorpioMark from "./ScorpioMark";
import "../styles/header.css";

const SECTION_IDS = navLinks.map((link) => link.id);

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);

const Header = () => {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  const active = useActiveSection(SECTION_IDS);
  const theme = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  // Close the mobile menu if the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px) and (min-aspect-ratio: 4/5)");
    const close = () => mq.matches && setOpen(false);

    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setOpen(false);

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header__inner">
        <a className="header__logo" href="#hero" onClick={() => setOpen(false)}>
          <span className="header__mark">
            <ScorpioMark />
          </span>
          <span>{profile.brand}</span>
        </a>

        <nav className={`header__nav ${open ? "is-open" : ""}`}>
          {navLinks.map((link, i) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`header__link ${active === link.id ? "is-active" : ""}`}
              style={{ "--i": i }}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          className="icon-btn header__theme"
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={`Switch to ${nextTheme} mode`}
          title={`Switch to ${nextTheme} mode`}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>

        <a className="header__cta" href="#contact" onClick={() => setOpen(false)}>
          Hire me
        </a>

        <button
          className={`header__toggle ${open ? "is-open" : ""}`}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div
        className={`header__scrim ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
    </header>
  );
};

export default Header;
