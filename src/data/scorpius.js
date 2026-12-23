/**
 * The Scorpius constellation, from real star positions.
 *
 * ra / dec  — sky position in degrees (J2000, rounded)
 * mag       — apparent brightness; lower is brighter
 * red       — Antares, the red supergiant at the scorpion's heart
 * label     — named on the chart
 */
export const scorpiusStars = {
  nu: { name: "Jabbah", ra: 243.0, dec: -19.46, mag: 4.0 },
  beta: { name: "Acrab", ra: 241.36, dec: -19.81, mag: 2.62, label: true },
  delta: { name: "Dschubba", ra: 240.08, dec: -22.62, mag: 2.29 },
  pi: { name: "Fang", ra: 239.71, dec: -26.11, mag: 2.89 },
  rho: { name: "Iklil", ra: 239.22, dec: -29.21, mag: 3.87 },
  sigma: { name: "Alniyat", ra: 245.3, dec: -25.59, mag: 2.88 },
  alpha: { name: "Antares", ra: 247.35, dec: -26.43, mag: 1.06, red: true, label: true },
  tau: { name: "Paikauhale", ra: 248.97, dec: -28.22, mag: 2.82 },
  epsilon: { name: "Larawag", ra: 252.54, dec: -34.29, mag: 2.29 },
  mu: { name: "Xamidimura", ra: 252.97, dec: -38.05, mag: 3.0 },
  zeta: { name: "Zeta Scorpii", ra: 253.65, dec: -42.36, mag: 3.62 },
  eta: { name: "Eta Scorpii", ra: 258.04, dec: -43.24, mag: 3.33 },
  theta: { name: "Sargas", ra: 264.33, dec: -43.0, mag: 1.86, label: true },
  iota: { name: "Iota Scorpii", ra: 266.9, dec: -40.13, mag: 3.0 },
  kappa: { name: "Girtab", ra: 265.62, dec: -39.03, mag: 2.39 },
  lambda: { name: "Shaula", ra: 263.4, dec: -37.1, mag: 1.62, label: true },
  upsilon: { name: "Lesath", ra: 262.69, dec: -37.3, mag: 2.7 },
};

/**
 * Stick-figure lines, in the order they draw on screen:
 * the claws first, then from the heart down through the tail to the sting.
 */
export const scorpiusLines = [
  ["nu", "beta"],
  ["beta", "delta"],
  ["delta", "pi"],
  ["pi", "rho"],
  ["delta", "sigma"],
  ["sigma", "alpha"],
  ["alpha", "tau"],
  ["tau", "epsilon"],
  ["epsilon", "mu"],
  ["mu", "zeta"],
  ["zeta", "eta"],
  ["eta", "theta"],
  ["theta", "iota"],
  ["iota", "kappa"],
  ["kappa", "lambda"],
  ["lambda", "upsilon"],
];
