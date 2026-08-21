import React, { useState, useEffect } from "react";
import "../styles/site.css";
import type { SiteContent } from "../types/content";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Team from "./Team";
import Services from "./Services";
import Contact from "./Contact";

// VITE_CONTENT_URL can point to a JSONBin.io bin URL for live updates without redeploy.
// JSONBin wraps data as { record: SiteContent }; a local /content.json is returned directly.
const CONTENT_URL: string = import.meta.env.VITE_CONTENT_URL ?? "/content.json";

export default function App() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(CONTENT_URL)
      .then((r) => r.json())
      .then((raw: unknown) => {
        const data =
          (raw as { record?: SiteContent }).record ?? (raw as SiteContent);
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
