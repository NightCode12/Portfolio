/**
 * The Scorpio glyph, drawn as an SVG.
 * The Unicode sign (U+264F) renders as a coloured emoji tile on most
 * phones and on Windows, so it is drawn here instead. The arched strokes
 * follow currentColor; the stinger uses the Antares red.
 */
const ScorpioMark = ({ className = "", title }) => (
  <svg
    className={`scorpio-mark ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : "true"}
    aria-label={title}
  >
    <path
      stroke="currentColor"
      d="M3.5 6.5v10.5M3.5 9.5c0-2 1.2-3 2.5-3s2.5 1 2.5 3V17M8.5 9.5c0-2 1.2-3 2.5-3s2.5 1 2.5 3v5.5c0 2.4 1.6 3.2 3.4 2.3"
    />
    <path className="scorpio-mark__sting" d="M16.9 17.3l3.6-2.8M17.9 14.5h2.6l-.3 2.5" />
  </svg>
);

export default ScorpioMark;
