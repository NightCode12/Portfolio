import { scorpiusLines, scorpiusStars } from "../data/scorpius";
import { GREEK, formatDec, formatRA, starPos } from "../lib/sky";
import "../styles/scorpius-chart.css";

/* ==========================================================================
   Scorpius, drawn from its real stars, with a target reticle locked on
   Antares, the red heart of the scorpion. Still: the lines draw in once
   on load, then nothing moves.
   ========================================================================== */

/* ── Draw-in timing: each line follows the last; a star lights up when
   the first line reaches it. ── */
const LINE_START = 0.7;
const LINE_STEP = 0.11;
const lightAt = {};
scorpiusLines.forEach(([a, b], i) => {
  const t = LINE_START + i * LINE_STEP;
  if (lightAt[a] === undefined) lightAt[a] = t;
  if (lightAt[b] === undefined) lightAt[b] = t + LINE_STEP;
});
const DONE = LINE_START + scorpiusLines.length * LINE_STEP;

/* ── Twinkle: each star gets its own speed and starting point, so they
   glow out of step, like real stars. The values come from a hash of the
   star's name, so they're random-looking but the same on every visit. ── */
const hash = (text) => {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295; // 0..1
};
const twinkle = (id) => {
  const duration = 1.8 + hash(`${id}:speed`) * 3.2; // 1.8–5s
  return {
    "--tw-dur": `${duration.toFixed(2)}s`,
    // A negative delay starts each star partway through its own cycle.
    "--tw-delay": `${(-hash(`${id}:phase`) * duration * 2).toFixed(2)}s`,
  };
};

const sizeOf = (mag) => (mag < 2 ? "l" : mag < 3 ? "m" : "s");
const RADIUS = { s: 2.6, m: 3.6, l: 4.8 };

/* Small names beside a few bright stars, relative to the star. */
const LABELS = {
  beta: { dx: 16, dy: -10, anchor: "start" },
  lambda: { dx: 16, dy: -14, anchor: "start" },
  theta: { dx: 0, dy: 32, anchor: "middle" },
};

const [AX, AY] = starPos.alpha;
const antares = scorpiusStars.alpha;
/* Callout path: out of the reticle up and to the left, then flat. */
const CALLOUT = { elbow: [AX - 86, AY - 86], end: [AX - 320, AY - 86] };

function Star({ id }) {
  const star = scorpiusStars[id];
  const [x, y] = starPos[id];
  const size = sizeOf(star.mag);
  const r = RADIUS[size] + (star.red ? 1.2 : 0);
  return (
    <g
      data-star={id}
      className={`chart-star chart-star--${size}${star.red ? " chart-star--red" : ""}`}
      style={{ "--d": `${lightAt[id] ?? 0}s`, ...twinkle(id) }}
    >
      {/* A soft gradient glow: looks like a blur, but costs no filter
          to repaint while it twinkles. */}
      <circle
        className="chart-star__glow"
        cx={x}
        cy={y}
        r={star.red ? r * 5.5 + 10 : r * 4 + 8}
        fill={star.red ? "url(#chart-glow-red)" : "url(#chart-glow)"}
      />
      {size !== "s" && (
        <path
          className="chart-star__flare"
          d={`M${x - r * 4.5},${y}H${x + r * 4.5}M${x},${y - r * 4.5}V${y + r * 4.5}`}
        />
      )}
      <circle className="chart-star__core" cx={x} cy={y} r={r} />
      <circle className="chart-star__ring" cx={x} cy={y} r={r + 9} />
    </g>
  );
}

export default function ScorpiusChart() {
  return (
    <div className="chart" aria-hidden="true">
      <svg viewBox="-340 -340 680 680" className="chart__svg">
        <defs>
          <radialGradient id="chart-glow">
            <stop offset="0" className="chart-glow-stop" />
            <stop offset="0.45" className="chart-glow-stop" stopOpacity="0.45" />
            <stop offset="1" className="chart-glow-stop" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="chart-glow-red">
            <stop offset="0" className="chart-glow-stop--red" />
            <stop offset="0.45" className="chart-glow-stop--red" stopOpacity="0.45" />
            <stop offset="1" className="chart-glow-stop--red" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Constellation lines */}
        {scorpiusLines.map(([a, b], i) => (
          <line
            key={`${a}-${b}`}
            className="chart-line"
            pathLength="1"
            x1={starPos[a][0]}
            y1={starPos[a][1]}
            x2={starPos[b][0]}
            y2={starPos[b][1]}
            style={{ "--d": `${LINE_START + i * LINE_STEP}s` }}
          />
        ))}

        {/* Reticle on Antares */}
        <g className="chart-reticle" style={{ "--d": `${DONE}s` }}>
          <circle cx={AX} cy={AY} r="24" className="chart-reticle__inner" />
          <circle cx={AX} cy={AY} r="42" className="chart-reticle__outer" />
          <path
            className="chart-reticle__ticks"
            d={`M${AX},${AY - 48}v-14M${AX},${AY + 48}v14M${AX - 48},${AY}h-14M${AX + 48},${AY}h14`}
          />
          <path
            className="chart-reticle__callout"
            pathLength="1"
            d={`M${AX - 30},${AY - 30}L${CALLOUT.elbow[0]},${CALLOUT.elbow[1]}H${CALLOUT.end[0]}`}
          />
          <text className="chart-callout chart-callout--title" x={CALLOUT.end[0]} y={CALLOUT.end[1] - 12}>
            {GREEK.alpha} SCO — {antares.name.toUpperCase()}
          </text>
          <text className="chart-callout" x={CALLOUT.end[0]} y={CALLOUT.end[1] + 20}>
            RA {formatRA(antares.ra)} · DEC {formatDec(antares.dec)}
          </text>
          <text className="chart-callout chart-callout--faint" x={CALLOUT.end[0]} y={CALLOUT.end[1] + 36}>
            HEART OF THE SCORPION
          </text>
        </g>

        {/* Stars, brightest drawn last so they sit on top */}
        {Object.keys(scorpiusStars)
          .sort((a, b) => scorpiusStars[b].mag - scorpiusStars[a].mag)
          .map((id) => (
            <Star key={id} id={id} />
          ))}

        {/* Names of a few bright stars */}
        {Object.entries(LABELS).map(([id, { dx, dy, anchor }]) => (
          <text
            key={id}
            className="chart-label"
            x={starPos[id][0] + dx}
            y={starPos[id][1] + dy}
            textAnchor={anchor}
            style={{ "--d": `${(lightAt[id] ?? 0) + 0.3}s` }}
          >
            {scorpiusStars[id].name.toUpperCase()}
          </text>
        ))}
      </svg>
    </div>
  );
}
