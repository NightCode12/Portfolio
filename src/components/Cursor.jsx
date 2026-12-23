import { useEffect, useRef } from "react";
import "../styles/cursor.css";

/**
 * Gold cursor: a dot that tracks the pointer exactly, a ring that trails
 * it and swells over anything clickable, and a short trail of sparkles.
 * Mouse and trackpad only; touch devices and reduced motion keep the
 * normal cursor and none of this runs.
 */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const CLICKABLE = "a, button, [role='button'], label, select, .card--interactive";

const SPARK_EVERY = 16; // px of travel between sparkles
const SPARK_MAX = 60;

export default function Cursor() {
  const dotRef = useRef();
  const ringRef = useRef();
  const canvasRef = useRef();

  useEffect(() => {
    if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) {
      return undefined;
    }

    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    root.classList.add("has-cursor");

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // The sparkle colour follows the theme's accent.
    let accent = "#d9a441";
    const readAccent = () => {
      accent = getComputedStyle(root).getPropertyValue("--accent").trim() || accent;
    };
    readAccent();
    const themeWatcher = new MutationObserver(readAccent);
    themeWatcher.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const pointer = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let travelled = 0;
    let shown = false;
    const sparks = [];

    const onMove = (e) => {
      const dx = e.clientX - pointer.x;
      const dy = e.clientY - pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      wake();

      if (!shown) {
        shown = true;
        ringPos.x = pointer.x;
        ringPos.y = pointer.y;
        root.classList.add("cursor-shown");
        return;
      }

      travelled += Math.hypot(dx, dy);
      if (travelled > SPARK_EVERY) {
        travelled = 0;
        if (sparks.length >= SPARK_MAX) sparks.shift();
        sparks.push({
          x: pointer.x + (Math.random() - 0.5) * 8,
          y: pointer.y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.15 + Math.random() * 0.25,
          size: 2 + Math.random() * 3,
          spin: Math.random() * Math.PI,
          born: performance.now(),
          life: 650 + Math.random() * 450,
        });
      }
    };

    const onOver = (e) => {
      ring.classList.toggle("is-hover", Boolean(e.target.closest?.(CLICKABLE)));
    };
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");
    const onLeave = () => {
      shown = false;
      root.classList.remove("cursor-shown");
    };

    // A four-point star.
    const drawSpark = (s, alpha) => {
      const r = s.size;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.spin);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
      ctx.restore();
    };

    /* The frame loop runs only while something moves: the ring is still
       catching up or a sparkle is still fading. Then it sleeps until the
       next pointer move, so an idle page does no work at all. */
    let frame = 0;
    let drewSparks = false;
    const tick = (now) => {
      const dx = pointer.x - ringPos.x;
      const dy = pointer.y - ringPos.y;
      ringPos.x += dx * 0.2;
      ringPos.y += dy * 0.2;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      if (drewSparks || sparks.length) {
        ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      }
      drewSparks = sparks.length > 0;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const age = (now - s.born) / s.life;
        if (age >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.spin += 0.04;
        drawSpark(s, (1 - age) * 0.9);
      }

      const settled = Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1;
      frame = settled && !sparks.length && !drewSparks ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      themeWatcher.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor", "cursor-shown");
    };
  }, []);

  return (
    <>
      <canvas className="cursor-trail" ref={canvasRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span />
      </div>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
    </>
  );
}
