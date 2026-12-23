import { useEffect, useRef } from "react";
import { scorpiusStars } from "../data/scorpius";
import { GREEK, chartToSky, formatDec, formatRA, nearestStar } from "../lib/sky";

/* ==========================================================================
   An observatory crosshair that follows the pointer across the hero and
   reads out where it points in the real sky. Near a star, it names it.
   Mouse and trackpad only; hidden over links and buttons, and off when
   reduced motion is on. It only moves when the pointer does.
   ========================================================================== */

const SNAP = 26; // chart units

export default function HeroCrosshair() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.parentElement;
    if (!el || !hero) return undefined;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return undefined;

    const label = el.querySelector(".crosshair__label");
    const svg = hero.querySelector(".chart__svg");
    const callouts = svg ? [...svg.querySelectorAll(".chart-callout")] : [];
    // True when the readout would sit on top of the Antares callout text.
    const coversCallout = () => {
      const r = label.getBoundingClientRect();
      return callouts.some((c) => {
        const b = c.getBoundingClientRect();
        return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
      });
    };
    let near = null;
    let frame = 0;
    let last = null;

    const setNear = (id) => {
      if (near === id) return;
      if (near) svg?.querySelector(`[data-star="${near}"]`)?.classList.remove("is-near");
      if (id) svg?.querySelector(`[data-star="${id}"]`)?.classList.add("is-near");
      near = id;
    };

    const update = () => {
      frame = 0;
      const e = last;
      const box = hero.getBoundingClientRect();
      const overUi = e.target instanceof Element && e.target.closest("a, button");
      el.classList.toggle("is-active", !overUi);
      el.style.setProperty("--cx", `${e.clientX - box.left}px`);
      el.style.setProperty("--cy", `${e.clientY - box.top}px`);

      const ctm = svg?.getScreenCTM();
      if (!ctm) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      const hit = nearestStar(p.x, p.y, SNAP);
      setNear(hit);
      el.classList.toggle("is-locked", Boolean(hit));

      if (hit) {
        const star = scorpiusStars[hit];
        label.textContent = `${GREEK[hit]} Sco · ${star.name} · mag ${star.mag.toFixed(2)}`;
      } else {
        const { ra, dec } = chartToSky(p.x, p.y);
        label.textContent = `RA ${formatRA(ra)} · Dec ${formatDec(dec)}`;
      }

      // Keep the readout off the Antares callout: move it above and to the
      // left of the pointer, and hide it if it would still overlap there.
      el.classList.remove("is-flipped", "is-muted");
      if (coversCallout()) {
        el.classList.add("is-flipped");
        if (coversCallout()) el.classList.add("is-muted");
      }
    };

    const onMove = (e) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      el.classList.remove("is-active", "is-locked");
      setNear(null);
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="crosshair" aria-hidden="true">
      <span className="crosshair__h" />
      <span className="crosshair__v" />
      <span className="crosshair__label" />
    </div>
  );
}
