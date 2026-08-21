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
    // Content URL priority:
    //   1. VITE_CONTENT_URL build-time env var (set in Vercel for production)
    //   2. JSONBin ID stored by the admin panel in localStorage — works for local testing
    //      without having to set any env var
    //   3. /content.json static fallback
    const envUrl =
      (import.meta.env.VITE_CONTENT_URL as string | undefined) ?? "";
    const binId = (import.meta.env.VITE_JSONBIN_ID as string | undefined) || "";
    const masterKey =
      (import.meta.env.VITE_JSONBIN_KEY as string | undefined) || "";

    console.log(
      `Loading content from ${envUrl || (binId ? `JSONBin ${binId}` : "/content.json")}`,
    );
    console.log("master key", masterKey);
    const url =
      envUrl ||
      (binId ? `https://api.jsonbin.io/v3/b/${binId}/latest` : "/content.json");

    // Private JSONBin bins require the X-Master-Key header even for GET requests.
    const init: RequestInit = masterKey
      ? { headers: { "X-Master-Key": masterKey } }
      : {};

    fetch(url, init)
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
