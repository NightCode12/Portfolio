import { scorpiusStars } from "../data/scorpius";

/* ==========================================================================
   Sky ↔ chart.
   Places the Scorpius stars on a flat chart, and turns a point on that chart
   back into real sky coordinates, for the hero's crosshair readout.
   ========================================================================== */

/** Chart units from the figure's centre to its farthest star. */
export const CHART_FIT = 300;

const CENTER_RA = 253;
const CENTER_DEC = -31;
const rad = (deg) => (deg * Math.PI) / 180;

/* Right ascension grows eastward, which is to the LEFT when you look up,
   so x is flipped; SVG y grows downward, so declination is flipped too.
   cos(dec) undoes the stretch away from the celestial equator. */
const project = ({ ra, dec }) => [-(ra - CENTER_RA) * Math.cos(rad(dec)), -(dec - CENTER_DEC)];

const raw = Object.fromEntries(Object.entries(scorpiusStars).map(([id, s]) => [id, project(s)]));
const xs = Object.values(raw).map((p) => p[0]);
const ys = Object.values(raw).map((p) => p[1]);
const mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
const reach = Math.max(...Object.values(raw).map(([x, y]) => Math.hypot(x - mid[0], y - mid[1])));
const scale = CHART_FIT / reach;

/** Each star's chart position, centred on the figure. */
export const starPos = Object.fromEntries(
  Object.entries(raw).map(([id, [x, y]]) => [id, [(x - mid[0]) * scale, (y - mid[1]) * scale]])
);

/** A chart point back to sky coordinates, in degrees. */
export function chartToSky(x, y) {
  const dec = CENTER_DEC - (y / scale + mid[1]);
  const ra = CENTER_RA - (x / scale + mid[0]) / Math.cos(rad(dec));
  return { ra: ((ra % 360) + 360) % 360, dec };
}

/** The star within `radius` chart units of a point, or null. */
export function nearestStar(x, y, radius) {
  let best = null;
  let bestDist = radius;
  for (const [id, [sx, sy]] of Object.entries(starPos)) {
    const d = Math.hypot(sx - x, sy - y);
    if (d < bestDist) {
      best = id;
      bestDist = d;
    }
  }
  return best;
}

const pad = (n) => String(n).padStart(2, "0");

/** 247.35 → "16h 29m" (minutes are as precise as the star data). */
export function formatRA(deg) {
  const totalMin = Math.round((deg / 15) * 60);
  return `${Math.floor(totalMin / 60) % 24}h ${pad(totalMin % 60)}m`;
}

/** −26.43 → "−26° 26′" */
export function formatDec(deg) {
  const totalMin = Math.round(Math.abs(deg) * 60);
  return `${deg < 0 ? "−" : "+"}${Math.floor(totalMin / 60)}° ${pad(totalMin % 60)}′`;
}

/** Bayer letters, by the keys used in the star data. */
export const GREEK = {
  alpha: "α",
  beta: "β",
  delta: "δ",
  epsilon: "ε",
  eta: "η",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  theta: "θ",
  upsilon: "υ",
  zeta: "ζ",
};
