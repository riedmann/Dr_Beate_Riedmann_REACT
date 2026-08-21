import React, { useState, useEffect } from "react";
import "../styles/site.css";
import type { SiteContent } from "../types/content";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Team from "./Team";
import Services from "./Services";
import Contact from "./Contact";

export default function App() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/content.json")
      .then((r) => r.json())
      .then((data: SiteContent) => {
        setContent(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error("Fehler beim Laden der Inhalte:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="site-loading">Laden…</div>;
  if (!content)
    return (
      <div className="site-loading">Inhalte konnten nicht geladen werden.</div>
    );

  return (
    <div>
      <Navbar content={content.nav} />
      <Hero slides={content.hero.slides} />
      <Team content={content.team} />
      <Services content={content.services} />
      <Contact content={content.contact} />
      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()}{" "}
          {content.contact.name || "Frauenzimmer Dornbirn"}
          &nbsp;|&nbsp;
          <a href="/impressum">Impressum &amp; Datenschutz</a>
        </p>
      </footer>
    </div>
  );
}
