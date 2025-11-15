import React, { useEffect, useRef, useState } from "react";
import "./App.css";

/**
 * App: enhanced movie card
 * - poster array + preload
 * - small parallax on mouse move (disabled when prefers-reduced-motion)
 * - accessible poster controls (prev/next)
 * - stickers lazy-loaded, decorative
 */

const POSTERS = [
  { src: "/elemental.jpg", src2x: "/posters/elemental@2x.jpg", alt: "Elemental movie poster" },
  // add more posters if you want; they'll be preloaded
  // { src: "/posters/other1.jpg", src2x: "/posters/other1@2x.jpg", alt: "Another movie poster" },
];

export default function App() {
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState(0);
  const cardRef = useRef(null);

  // detect reduced motion preference
  const reduceMotion = typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  // entrance
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80);
    return () => clearTimeout(t);
  }, []);

  // preload poster images (and 2x if provided)
  useEffect(() => {
    POSTERS.forEach(p => {
      const i = new Image();
      i.src = p.src;
      if (p.src2x) {
        const i2 = new Image();
        i2.src = p.src2x;
      }
    });
  }, []);

  // Parallax / subtle follow mouse on card (only when not reduced motion)
  useEffect(() => {
    if (reduceMotion) return;

    const el = cardRef.current;
    if (!el) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // normalized -1 .. 1
      const nx = (e.clientX - cx) / (rect.width / 2);
      const ny = (e.clientY - cy) / (rect.height / 2);
      // clamp
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      el.style.setProperty("--mx", clamp(nx).toFixed(3));
      el.style.setProperty("--my", clamp(ny).toFixed(3));
    };

    const onLeave = () => {
      el.style.setProperty("--mx", "0");
      el.style.setProperty("--my", "0");
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("blur", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("blur", onLeave);
    };
  }, [reduceMotion]);

  // poster controls
  const prevPoster = () => setIndex((i) => (i - 1 + POSTERS.length) % POSTERS.length);
  const nextPoster = () => setIndex((i) => (i + 1) % POSTERS.length);

  const poster = POSTERS[index];

  return (
    <div className="page">
      <div
        className={`card ${ready ? "is-ready" : ""}`}
        ref={cardRef}
        style={{ ["--reduced-motion"]: reduceMotion ? 1 : 0 }}
      >
        {/* poster area */}
        <div className="poster-wrapper" aria-hidden={false}>
          <picture>
            {/* user can provide src2x optionally */}
            {poster?.src2x && <source srcSet={`${poster.src2x} 2x, ${poster.src}`} />}
            <img
              className="poster-image"
              src={poster?.src}
              alt={poster?.alt || "Movie poster"}
              loading="eager" // we want poster visible quickly (preloaded in effect)
              draggable="false"
            />
          </picture>

          <div className="poster-badge" aria-hidden>
            {new URL(poster.src, window.location.origin).pathname.split("/").slice(-1)[0].split(".")[0] /* nice quick label */}
          </div>

          {/* poster controls (visually discreet but keyboard-accessible) */}
          {POSTERS.length > 1 && (
            <>
              <button
                className="poster-control prev"
                onClick={prevPoster}
                aria-label="Previous poster"
                title="Previous poster"
              >
                ‹
              </button>
              <button
                className="poster-control next"
                onClick={nextPoster}
                aria-label="Next poster"
                title="Next poster"
              >
                ›
              </button>
            </>
          )}
        </div>

        {/* decorative stickers (aria-hidden since decorative) */}
        <img src="/sticker1.png" alt="" aria-hidden="true" loading="lazy" className="sticker sticker-1 top-left" />
        <img src="/sticker2.png" alt="" aria-hidden="true" loading="lazy" className="sticker sticker-2 top-right" />
        <img src="/sticker3.png" alt="" aria-hidden="true" loading="lazy" className="sticker sticker-3 bottom-left" />
        <img src="/sticker4.png" alt="" aria-hidden="true" loading="lazy" className="sticker sticker-4 bottom-right" />

        {/* content */}
        <div className="card-content" role="region" aria-labelledby="movie-title">
          <header className="card-header">
            <h1 id="movie-title" className="title">Saturday Movie Night</h1>
          </header>

          <section className="card-body">
            <p className="subtitle">
              If you're not sleepy or busy, apakah mau menonton film yg tertunda 1 bulan itu?
            </p>

            <p className="details">
              📅 Tonight, 23.00 WIB <br />
              🎬 Elemental <br />
              📍 Discord
            </p>

            <p className="footer-note">Let me know yaa.</p>

            <div className="card-actions">
              <a
                className="rsvp-button"
                href="https://wa.me/6287783819079?text=Ayoooo%20letsgooo!"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="RSVP via Whatsapp"
              >
                Click here if you're down!
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
