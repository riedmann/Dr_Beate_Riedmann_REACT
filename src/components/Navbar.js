import React, { useState, useEffect } from "react";

export default function Navbar({ content }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  if (!content) return null;

  return (
    <nav className={`site-navbar${scrolled ? " scrolled" : ""}`}>
      <div className="site-navbar-brand">{content.title}</div>

      <button
        className="site-navbar-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Menü öffnen"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <ul className={`site-navbar-links${menuOpen ? " open" : ""}`}>
        {content.links.map((link) => (
          <li key={link.href}>
            <a href={`#${link.href}`} onClick={(e) => scrollTo(e, link.href)}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
