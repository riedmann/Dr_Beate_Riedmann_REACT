import React, { useState, useEffect } from "react";
import type { Slide } from "../types/content";

interface Props {
  slides: Slide[];
  notice?: string;
  noticeActive?: boolean;
}

export default function Hero({ slides, notice, noticeActive }: Props) {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((i) => {
        setPrev(i);
        return (i + 1) % slides.length;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const topGradient =
    "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0) 65%)";
  const fullOverlay = "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.35))";

  const bgStyleFor = (slide: Slide): React.CSSProperties =>
    slide.image
      ? {
          backgroundImage: slide.dark
            ? `${fullOverlay}, ${topGradient}, url(${slide.image})`
            : `${topGradient}, url(${slide.image})`,
        }
      : {};

  if (slides.length === 0) {
    return (
      <section id="hero" className="site-hero">
        <div className="site-hero-content">
          <h1 className="site-hero-title">Frauenzimmer Dornbirn</h1>
        </div>
      </section>
    );
  }

  const goTo = (idx: number) => {
    setPrev(current);
    setCurrent(idx);
  };

  const slide = slides[current];

  return (
    <section id="hero" className="site-hero">
      {/* Previous slide — stays fully opaque as the outgoing underlay */}
      {prev !== null && (
        <div className="site-hero-bg" style={bgStyleFor(slides[prev])} />
      )}
      {/* Current slide — keyed so React remounts it, re-triggering the fade-in */}
      <div
        key={current}
        className="site-hero-bg site-hero-bg--active"
        style={bgStyleFor(slides[current])}
      />

      <div className="site-hero-content">
        {noticeActive && notice ? (
          <div className="site-hero-notice" role="note">
            <span className="site-hero-notice-label">Hinweis</span>
            <p className="site-hero-notice-text">{notice}</p>
          </div>
        ) : (
          <>
            {slide.title && <h1 className="site-hero-title">{slide.title}</h1>}
            {slide.maintext && (
              <p className="site-hero-maintext">{slide.maintext}</p>
            )}
            {slide.subtext && (
              <p className="site-hero-subtext">{slide.subtext}</p>
            )}
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="site-hero-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`site-hero-dot${i === current ? " active" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
