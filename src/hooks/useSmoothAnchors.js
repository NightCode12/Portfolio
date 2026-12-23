import { useEffect } from "react";

/* Eases in, travels, and settles: no lurch at the start, no snap at the end. */
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* Longer jumps take a little longer, within limits, so a hop to the next
   section and a run to the bottom of the page both feel unhurried. */
const durationFor = (distance) => Math.min(1100, Math.max(550, 380 + distance * 0.18));

/**
 * Glides to in-page links (href="#section") instead of jumping. It respects
 * each section's scroll-margin-top (the fixed header), updates the URL hash
 * without a jump, and stops at once if the visitor scrolls themselves.
 * Under reduced motion, links jump as normal.
 */
export function useSmoothAnchors() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const root = document.documentElement;
    let frame = 0;

    const stop = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      root.style.scrollBehavior = "";
    };

    const glideTo = (target) => {
      stop();
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const maxY = root.scrollHeight - window.innerHeight;
      const from = window.scrollY;
      const to = Math.max(0, Math.min(maxY, target.getBoundingClientRect().top + from - margin));
      const distance = Math.abs(to - from);
      if (distance < 2) return;

      const duration = durationFor(distance);
      const start = performance.now();
      // The CSS smooth scroll would fight every step of ours.
      root.style.scrollBehavior = "auto";

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        window.scrollTo(0, from + (to - from) * easeInOutCubic(t));
        if (t < 1) {
          frame = requestAnimationFrame(step);
        } else {
          frame = 0;
          root.style.scrollBehavior = "";
        }
      };
      frame = requestAnimationFrame(step);
    };

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const target = id && document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      glideTo(target);
    };

    // Any scroll input from the visitor takes over from the glide.
    const interrupt = () => stop();
    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) stop();
    };

    document.addEventListener("click", onClick);
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("keydown", onKey);

    return () => {
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
}
