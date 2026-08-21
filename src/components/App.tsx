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
    fetch("/api/content")
      .then((r) => r.json())
      .then((raw: unknown) => {
        const typed = raw as { record?: SiteContent; success?: boolean };
        // JSONBin returns { success: false, message: "..." } on auth errors
        if (typed.success === false) throw new Error("JSONBin auth error");
        // JSONBin wraps the payload in { record: ... }; local JSON is unwrapped
        const data = typed.record ?? (raw as SiteContent);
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
      <Hero
        slides={content.hero.slides}
        notice={content.hero.notice}
        noticeActive={content.hero.noticeActive}
      />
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
