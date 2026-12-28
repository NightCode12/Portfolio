import { navLinks, profile } from "../data/site";
import ScorpioMark from "./ScorpioMark";
import "../styles/footer.css";

/* The atlas's last line: the mark, the sections as an index, the credit. */
const Footer = () => (
  <footer className="footer">
    <div className="footer__inner">
      <a className="footer__logo" href="#hero">
        <span className="footer__mark">
          <ScorpioMark />
        </span>
        <span>{profile.brand}</span>
      </a>

      <nav className="footer__nav" aria-label="Footer">
        {navLinks.map((link, i) => (
          <a key={link.id} href={`#${link.id}`}>
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {link.label}
          </a>
        ))}
      </nav>

      <p className="footer__copy">
        © {new Date().getFullYear()} {profile.name}. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
