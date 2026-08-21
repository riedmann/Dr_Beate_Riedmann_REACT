import React, { useState, useEffect } from "react";

export default function Hero({ slides }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((i) => (i + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides]);

  if (!slides || slides.length === 0) {
    return (
      <section id="hero" className="site-hero">
        <div className="site-hero-content">
          <h1 className="site-hero-title">Dr. Beate Riedmann</h1>
        </div>
      </section>
    );
  }

  const slide = slides[current];

  const bgStyle = slide.image
    ? {
        backgroundImage: slide.dark
          ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${slide.image})`
          : `url(${slide.image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {};

  return (
    <section id="hero" className="site-hero" style={bgStyle}>
      <div className="site-hero-content">
        <h1 className="site-hero-title">{slide.title}</h1>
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
