import { useCallback, useEffect, useRef, useState } from "react";
import { useBodyLock } from "../hooks/useBodyLock";
import "../styles/shot-viewer.css";

/* ==========================================================================
   Shot viewer: a project's screenshots full screen, framed like the
   hero's star chart (crop marks, mono labels), with a filmstrip of every
   shot along the bottom. ‹ › or the arrow keys step through, a swipe works
   on touch, Esc or a click on the backdrop closes it.

   shots: [{ full, thumb, mini }] — the full-size image, a 640px copy
   (shown while the full one loads) and a 200px copy for the filmstrip.
   ========================================================================== */

const EXIT_MS = 200;
const SWIPE = 45; // px

const pad = (n) => String(n).padStart(2, "0");

const Chevron = ({ flip }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

const Close = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

export default function ShotViewer({ title, number, shots, start = 0, onClose, onIndex }) {
  const [index, setIndex] = useState(start);
  const [closing, setClosing] = useState(false);
  const rootRef = useRef(null);
  const stripRef = useRef(null);
  const touchX = useRef(0);
  const restoreFocus = useRef(null);
  const total = shots.length;
  const multiple = total > 1;

  useBodyLock(true);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, EXIT_MS);
  }, [onClose]);

  const go = useCallback(
    (step) => {
      if (multiple) setIndex((i) => (i + step + total) % total);
    },
    [multiple, total],
  );

  /* Tell the owner where we are, so the panel shows the same shot. */
  useEffect(() => {
    onIndex?.(index);
  }, [index, onIndex]);

  /* Keep the current thumbnail in view in the filmstrip. */
  useEffect(() => {
    stripRef.current
      ?.querySelector(".is-current")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);

  useEffect(() => {
    restoreFocus.current = document.activeElement;
    rootRef.current?.focus();
    return () => restoreFocus.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") return close();
      if (e.key === "ArrowRight") return go(1);
      if (e.key === "ArrowLeft") return go(-1);
      if (e.key !== "Tab") return;

      // Keep tabbing inside the viewer.
      const items = rootRef.current?.querySelectorAll("button:not([disabled])");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  /* Warm the next shot, so stepping forward is instant. */
  useEffect(() => {
    if (!multiple) return;
    const img = new Image();
    img.src = shots[(index + 1) % total].full;
  }, [index, multiple, shots, total]);

  const stop = (e) => e.stopPropagation();
  const shot = shots[index];

  return (
    <div
      ref={rootRef}
      className={`shot-viewer${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshots`}
      tabIndex={-1}
      onClick={close}
    >
      <header className="shot-viewer__bar" onClick={stop}>
        <p className="shot-viewer__title">
          <span>No. {pad(number)}</span>
          <span className="shot-viewer__name">{title}</span>
        </p>
        <p className="shot-viewer__count" aria-live="polite">
          {pad(index + 1)} <span>/ {pad(total)}</span>
        </p>
        <button type="button" className="shot-viewer__btn" onClick={close} aria-label="Close screenshots">
          <Close />
        </button>
      </header>

      <div className="shot-viewer__body">
        {multiple && (
          <button
            type="button"
            className="shot-viewer__btn shot-viewer__nav"
            onClick={(e) => {
              stop(e);
              go(-1);
            }}
            aria-label="Previous screenshot"
          >
            <Chevron />
          </button>
        )}

        <figure
          className="shot-viewer__frame"
          onClick={stop}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1);
          }}
        >
          {/* The small copy shows at once; the full image paints over it. */}
          <img
            key={index}
            className="shot-viewer__img"
            src={shot.full}
            alt={`${title} screenshot ${index + 1} of ${total}`}
            style={{ backgroundImage: `url("${shot.thumb}")` }}
            decoding="async"
            draggable="false"
          />
          <span className="shot-viewer__corner shot-viewer__corner--tl" />
          <span className="shot-viewer__corner shot-viewer__corner--tr" />
          <span className="shot-viewer__corner shot-viewer__corner--bl" />
          <span className="shot-viewer__corner shot-viewer__corner--br" />
        </figure>

        {multiple && (
          <button
            type="button"
            className="shot-viewer__btn shot-viewer__nav"
            onClick={(e) => {
              stop(e);
              go(1);
            }}
            aria-label="Next screenshot"
          >
            <Chevron flip />
          </button>
        )}
      </div>

      {multiple && (
        <div className="shot-viewer__strip" ref={stripRef} onClick={stop}>
          {shots.map((s, n) => (
            <button
              type="button"
              key={s.full}
              className={`shot-viewer__thumb${n === index ? " is-current" : ""}`}
              onClick={() => setIndex(n)}
              aria-label={`Screenshot ${n + 1} of ${total}`}
              aria-current={n === index || undefined}
            >
              <img src={s.mini ?? s.thumb} alt="" decoding="async" draggable="false" />
              <span>{pad(n + 1)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
