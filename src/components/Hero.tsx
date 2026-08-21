import React, { useState, useEffect } from "react";
import type { Slide } from "../types/content";

interface Props {
  slides: Slide[];
}

export default function Hero({ slides }: Props) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((i) => (i + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <section id="hero" className="site-hero">
        <div className="site-hero-content">
          <h1 className="site-hero-title">Frauenzimmer Dornbirn</h1>
        </div>
      </section>
    );
  }

  const slide = slides[current];

  const topGradient =
    "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0) 65%)";
  const fullOverlay = "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.35))";

  const bgStyle: React.CSSProperties = slide.image
    ? {
        backgroundImage: slide.dark
          ? `${fullOverlay}, ${topGradient}, url(${slide.image})`
          : `${topGradient}, url(${slide.image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {};

  return (
    <section id="hero" className="site-hero">
      {/* Keyed so React remounts it on slide change → triggers CSS fade-in */}
      <div key={current} className="site-hero-bg" style={bgStyle} />

      <div className="site-hero-content">
        {slide.title && <h1 className="site-hero-title">{slide.title}</h1>}
        {slide.maintext && (
          <p className="site-hero-maintext">{slide.maintext}</p>
        )}
        {slide.subtext && <p className="site-hero-subtext">{slide.subtext}</p>}
      </div>

      {slides.length > 1 && (
        <div className="site-hero-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`site-hero-dot${i === current ? " active" : ""}`}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
