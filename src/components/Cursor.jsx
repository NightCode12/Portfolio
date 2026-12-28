import { useEffect, useRef } from "react";
import "../styles/cursor.css";

/**
 * Gold cursor: a dot that tracks the pointer exactly, and a ring that
 * trails it and swells over anything clickable.
 * Mouse and trackpad only; touch devices and reduced motion keep the
 * normal cursor and none of this runs.
 */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const CLICKABLE = "a, button, [role='button'], label, select, .card--interactive";

export default function Cursor() {
  const dotRef = useRef();
  const ringRef = useRef();

  useEffect(() => {
    if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) {
      return undefined;
    }

    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    root.classList.add("has-cursor");

    const pointer = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let shown = false;

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      wake();

      if (!shown) {
        shown = true;
        ringPos.x = pointer.x;
        ringPos.y = pointer.y;
        root.classList.add("cursor-shown");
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

    /* The frame loop runs only while the ring is still catching up; then
       it sleeps until the next pointer move, so an idle page does no work
       at all. */
    let frame = 0;
    const tick = () => {
      const dx = pointer.x - ringPos.x;
      const dy = pointer.y - ringPos.y;
      ringPos.x += dx * 0.2;
      ringPos.y += dy * 0.2;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      const settled = Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor", "cursor-shown");
    };
  }, []);

  return (
    <>
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span />
      </div>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
    </>
  );
}
