import React, { useState, useEffect } from "react";
import type { NavContent } from "../types/content";

interface Props {
  content: NavContent;
}

export default function Navbar({ content }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    document.getElementById(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className={`site-navbar${scrolled ? " scrolled" : ""}`}>
      <div className="site-navbar-brand">{content.title}</div>

      <button
        className="site-navbar-toggle"
        onClick={() => setMenuOpen((o) => !o)}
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
