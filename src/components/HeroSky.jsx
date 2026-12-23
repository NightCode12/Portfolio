import { useEffect, useRef } from "react";

/**
 * The hero's sky, on a plain 2D canvas.
 * Dark: deep space — stars in real colours, a faint Milky Way band, a few
 * bright stars with flares, and now and then a shooting star.
 * Light: overcast — only a few faint stars, fading out toward the horizon.
 * Seeded, so the sky is the same on every visit. Pauses off screen; with
 * reduced motion it draws once and stays still.
 */
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const STAR_TINTS = ["#ffffff", "#ffffff", "#e6ecff", "#cfdcff", "#fff1d8", "#dfe6f0"];

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function HeroSky() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const reduced = window.matchMedia(REDUCED_MOTION).matches;

    let width = 0;
    let height = 0;
    let stars = [];

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = mulberry32(42);
      const wide = width >= 900;
      const field = wide ? 170 : 80;
      const band = wide ? 110 : 50;
      stars = [];

      // Scattered stars: mostly tiny and faint.
      for (let i = 0; i < field; i++) {
        stars.push({
          x: rand() * width,
          y: rand() * height,
          r: 0.35 + Math.pow(rand(), 4) * 1.3,
          tint: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)],
          phase: rand() * Math.PI * 2,
          speed: 0.4 + rand() * 1.1,
          band: false,
        });
      }

      // The Milky Way: fine dust gathered along a diagonal.
      for (let i = 0; i < band; i++) {
        const along = rand();
        const spread = (rand() + rand() + rand() - 1.5) * height * 0.12;
        stars.push({
          x: along * width + spread * 0.5,
          y: height * (0.92 - along * 0.85) + spread,
          r: 0.3 + Math.pow(rand(), 5) * 0.8,
          tint: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)],
          phase: rand() * Math.PI * 2,
          speed: 0.3 + rand() * 0.8,
          band: true,
        });
      }

      // A handful of bright stars with flares.
      for (let i = 0; i < (wide ? 7 : 4); i++) {
        stars.push({
          x: rand() * width,
          y: rand() * height * 0.9,
          r: 1.5 + rand() * 0.8,
          tint: STAR_TINTS[Math.floor(rand() * 4)],
          phase: rand() * Math.PI * 2,
          speed: 0.5 + rand() * 0.6,
          bright: true,
        });
      }
    };

    // Shooting stars (dark mode, with motion only).
    const meteors = [];
    let nextMeteor = 2500;
    const spawnMeteor = (time) => {
      meteors.push({
        x: width * (0.35 + Math.random() * 0.6),
        y: height * Math.random() * 0.35,
        born: time,
        life: 900,
        angle: Math.PI * (0.78 + Math.random() * 0.1), // heading down-left
        speed: 0.75 + Math.random() * 0.35, // px per ms
      });
      nextMeteor = time + 4000 + Math.random() * 5000;
    };

    const drawStar = (s, alpha, light) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = light ? "#4a5566" : s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.bright && !light) {
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7);
        glow.addColorStop(0, "rgba(255, 244, 220, 0.35)");
        glow.addColorStop(1, "rgba(255, 244, 220, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = s.tint;
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = alpha * 0.55;
        const f = s.r * 6;
        ctx.beginPath();
        ctx.moveTo(s.x - f, s.y);
        ctx.lineTo(s.x + f, s.y);
        ctx.moveTo(s.x, s.y - f);
        ctx.lineTo(s.x, s.y + f);
        ctx.stroke();
      }
    };

    const draw = (time) => {
      const light = root.dataset.theme === "light";
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const twinkle = reduced ? 0.8 : 0.6 + 0.4 * Math.sin(time * 0.001 * s.speed + s.phase);
        let alpha = twinkle * (s.band ? 0.55 : 0.9);
        if (light) {
          // Light: no Milky Way, and stars fade out toward the horizon.
          if (s.band) continue;
          alpha *= 0.45 * Math.max(0, 1 - s.y / (height * 0.5));
          if (alpha < 0.02) continue;
        }
        drawStar(s, alpha, light);
      }

      if (!reduced && !light) {
        if (time > nextMeteor) spawnMeteor(time);
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          const age = (time - m.born) / m.life;
          if (age >= 1) {
            meteors.splice(i, 1);
            continue;
          }
          const dist = (time - m.born) * m.speed;
          const hx = m.x + Math.cos(m.angle) * dist;
          const hy = m.y + Math.sin(m.angle) * dist;
          const tail = 130;
          const tx = hx - Math.cos(m.angle) * tail;
          const ty = hy - Math.sin(m.angle) * tail;
          const fade = Math.sin(age * Math.PI);
          const streak = ctx.createLinearGradient(hx, hy, tx, ty);
          streak.addColorStop(0, `rgba(255, 246, 225, ${0.9 * fade})`);
          streak.addColorStop(1, "rgba(255, 246, 225, 0)");
          ctx.globalAlpha = 1;
          ctx.strokeStyle = streak;
          ctx.lineWidth = 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    build();
    const resizer = new ResizeObserver(() => {
      build();
      if (reduced) draw(0);
    });
    resizer.observe(canvas);

    if (reduced) {
      draw(0);
      const themeWatcher = new MutationObserver(() => draw(0));
      themeWatcher.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      return () => {
        resizer.disconnect();
        themeWatcher.disconnect();
      };
    }

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);

    /* The twinkle is slow, so 30 redraws a second look the same as 60
       at half the work; off screen, nothing is drawn at all. */
    let frame;
    let lastDraw = 0;
    const tick = (time) => {
      frame = requestAnimationFrame(tick);
      if (!visible || time - lastDraw < 32) return;
      lastDraw = time;
      draw(time);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      observer.disconnect();
    };
  }, []);

  return <canvas className="hero__sky" ref={canvasRef} aria-hidden="true" />;
}
