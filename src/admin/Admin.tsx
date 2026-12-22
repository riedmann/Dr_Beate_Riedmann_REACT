import React, { useState } from "react";
import "./admin.css";
import {
  CARD_IMAGE,
  HERO_IMAGE,
  prepareImage,
  type ImageSpec,
} from "./image";
import type {
  SiteContent,
  NavContent,
  HeroContent,
  TeamContent,
  ServicesContent,
  ContactContent,
  Slide,
  NavLink,
  TeamMember,
  ServiceItem,
  HourEntry,
} from "../types/content";

// ------------------------------------------------------------------ constants
type AdminSection = "nav" | "hero" | "team" | "services" | "contact";

const SECTIONS: { key: AdminSection; label: string }[] = [
  { key: "nav", label: "Navigation" },
  { key: "hero", label: "Hero / Slider" },
  { key: "team", label: "Team" },
  { key: "services", label: "Leistungen" },
  { key: "contact", label: "Kontakt" },
];

const uid = () => Math.random().toString(36).slice(2, 10);

const EMPTY: SiteContent = {
  nav: { title: "Frauenzimmer Dornbirn", links: [] },
  hero: {
    slides: [
      {
        id: uid(),
        title: "",
        maintext: "",
        subtext: "",
        image: "",
        dark: true,
      },
    ],
    notice: "",
    noticeActive: false,
  },
  team: { title: "Unser Team", description: "", members: [] },
  services: { title: "Leistungen", description: "", items: [] },
  contact: {
    name: "",
    address: "",
    city: "",
    phone: "",
    fax: "",
    email: "",
    hours: [],
    mapEmbed: "",
  },
};

// ------------------------------------------------------------------ helpers
function inp(
  label: string,
  value: string,
  onChange: (v: string) => void,
  placeholder = "",
) {
  return (
    <label className="adm-label">
      {label}
      <input
        className="adm-input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function ImgInp({
  label,
  value,
  spec,
  onChange,
}: {
  label: string;
  value: string;
  spec: ImageSpec;
  onChange: (v: string) => void;
}) {
  const [uploading, setUploading] = React.useState(false);
  // Real size of the image currently shown in the preview.
  const [loaded, setLoaded] = React.useState<{
    src: string;
    width: number;
    height: number;
  } | null>(null);
  const size = loaded?.src === value ? loaded : null;
  const fileRef = React.useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const image = await prepareImage(file, spec);
      const token = sessionStorage.getItem("admin-token") ?? "";
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": image.type,
        },
        body: image,
      });
      if (res.status === 401)
        throw new Error("Sitzung abgelaufen, bitte neu anmelden.");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { url } = (await res.json()) as { url: string };
      onChange(url);
    } catch (err) {
      const reason = err instanceof Error ? ` (${err.message})` : "";
      alert(`Upload fehlgeschlagen.${reason}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <label className="adm-label">
      {label}
      <div className="adm-img-row">
        <input
          className="adm-input"
          value={value}
          placeholder="https://…"
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="adm-btn-secondary"
          style={{ whiteSpace: "nowrap" }}
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? "…" : "↑ Hochladen"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
      </div>
      {value && (
        <img
          src={value}
          alt=""
          onLoad={(e) =>
            setLoaded({
              src: value,
              width: e.currentTarget.naturalWidth,
              height: e.currentTarget.naturalHeight,
            })
          }
          style={{
            marginTop: "0.4rem",
            maxHeight: "80px",
            borderRadius: "4px",
            objectFit: "cover",
          }}
        />
      )}
      {size && size.width < spec.minWidth && (
        <span className="adm-warning">
          ⚠ Bild ist zu klein ({size.width} × {size.height} px) und kann
          unscharf wirken. Empfohlen sind mindestens {spec.minWidth} px Breite.
        </span>
      )}
    </label>
  );
}

function area(label: string, value: string, onChange: (v: string) => void) {
  return (
    <label className="adm-label">
      {label}
      <textarea
        className="adm-textarea"
        value={value}
        rows={3}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

// ------------------------------------------------------------------ sub-editors

function NavEditor({
  data,
  onChange,
}: {
  data: NavContent;
  onChange: (d: NavContent) => void;
}) {
  const addLink = () =>
    onChange({ ...data, links: [...data.links, { label: "", href: "" }] });

  const updateLink = (i: number, field: keyof NavLink, val: string) => {
    const links = data.links.map((l, idx) =>
      idx === i ? { ...l, [field]: val } : l,
    );
    onChange({ ...data, links });
  };

  const removeLink = (i: number) =>
    onChange({ ...data, links: data.links.filter((_, idx) => idx !== i) });

  return (
    <div>
      {inp("Seitenname / Logo-Text", data.title, (v) =>
        onChange({ ...data, title: v }),
      )}
      <p className="adm-sub">Navigation Links</p>
      {data.links.map((l, i) => (
        <div key={i} className="adm-row">
          {inp("Bezeichnung", l.label, (v) => updateLink(i, "label", v))}
          {inp(
            "Abschnitt-ID (href)",
            l.href,
            (v) => updateLink(i, "href", v),
            "z.B. team",
          )}
          <button className="adm-btn-danger" onClick={() => removeLink(i)}>
            ✕
          </button>
        </div>
      ))}
      <button className="adm-btn-add" onClick={addLink}>
        + Link hinzufügen
      </button>
    </div>
  );
}

function HeroEditor({
  data,
  onChange,
}: {
  data: HeroContent;
  onChange: (d: HeroContent) => void;
}) {
  const addSlide = () =>
    onChange({
      ...data,
      slides: [
        ...data.slides,
        {
          id: uid(),
          title: "",
          maintext: "",
          subtext: "",
          image: "",
          dark: true,
        },
      ],
    });

  const updateSlide = (i: number, field: string, val: string | boolean) => {
    const slides = data.slides.map((s, idx) =>
      idx === i ? ({ ...s, [field]: val } as Slide) : s,
    );
    onChange({ ...data, slides });
  };

  const removeSlide = (i: number) =>
    onChange({
      ...data,
      slides: data.slides.filter((_, idx) => idx !== i),
    });

  return (
    <div>
      <div className="adm-card">
        <div className="adm-card-header">
          <strong>Hinweis (erscheint auf allen Slides)</strong>
          <label className="adm-label adm-check" style={{ margin: 0 }}>
            <input
              type="checkbox"
              checked={data.noticeActive ?? false}
              onChange={(e) =>
                onChange({ ...data, noticeActive: e.target.checked })
              }
            />
            &nbsp;Anzeigen
          </label>
        </div>
        {inp(
          "Hinweis-Text",
          data.notice ?? "",
          (v) => onChange({ ...data, notice: v }),
          "z.B. Urlaub vom 1.–15. August",
        )}
      </div>

      {data.slides.map((s, i) => (
        <div key={s.id} className="adm-card">
          <div className="adm-card-header">
            <strong>Slide {i + 1}</strong>
            <button className="adm-btn-danger" onClick={() => removeSlide(i)}>
              Slide löschen
            </button>
          </div>
          {inp("Titel", s.title, (v) => updateSlide(i, "title", v))}
          {inp("Haupttext", s.maintext, (v) => updateSlide(i, "maintext", v))}
          {inp("Untertext", s.subtext, (v) => updateSlide(i, "subtext", v))}
          <ImgInp
            label="Bild-URL"
            value={s.image}
            spec={HERO_IMAGE}
            onChange={(v) => updateSlide(i, "image", v)}
          />
          <label className="adm-label adm-check">
            <input
              type="checkbox"
              checked={s.dark}
              onChange={(e) => updateSlide(i, "dark", e.target.checked)}
            />
            &nbsp;Dunkles Overlay aktivieren
          </label>
        </div>
      ))}
      <button className="adm-btn-add" onClick={addSlide}>
        + Slide hinzufügen
      </button>
    </div>
  );
}

function TeamEditor({
  data,
  onChange,
}: {
  data: TeamContent;
  onChange: (d: TeamContent) => void;
}) {
  const addMember = () =>
    onChange({
      ...data,
      members: [
        ...data.members,
        { id: uid(), name: "", role: "", description: "", image: "" },
      ],
    });

  const updateMember = (i: number, field: string, val: string) => {
    const members = data.members.map((m, idx) =>
      idx === i ? ({ ...m, [field]: val } as TeamMember) : m,
    );
    onChange({ ...data, members });
  };

  const removeMember = (i: number) =>
    onChange({ ...data, members: data.members.filter((_, idx) => idx !== i) });

  return (
    <div>
      {inp("Überschrift", data.title, (v) => onChange({ ...data, title: v }))}
      {area("Beschreibung", data.description, (v) =>
        onChange({ ...data, description: v }),
      )}
      <p className="adm-sub">Teammitglieder</p>
      {data.members.map((m, i) => (
        <div key={m.id} className="adm-card">
          <div className="adm-card-header">
            <strong>{m.name || `Person ${i + 1}`}</strong>
            <button className="adm-btn-danger" onClick={() => removeMember(i)}>
              Löschen
            </button>
          </div>
          {inp("Name", m.name, (v) => updateMember(i, "name", v))}
          {inp("Rolle / Titel", m.role, (v) => updateMember(i, "role", v))}
          {area("Beschreibung", m.description, (v) =>
            updateMember(i, "description", v),
          )}
          <ImgInp
            label="Bild-URL"
            value={m.image}
            spec={CARD_IMAGE}
            onChange={(v) => updateMember(i, "image", v)}
          />
        </div>
      ))}
      <button className="adm-btn-add" onClick={addMember}>
        + Teammitglied hinzufügen
      </button>
    </div>
  );
}

function ServicesEditor({
  data,
  onChange,
}: {
  data: ServicesContent;
  onChange: (d: ServicesContent) => void;
}) {
  const addItem = () =>
    onChange({
      ...data,
      items: [
        ...data.items,
        { id: uid(), title: "", description: "", image: "" },
      ],
    });

  const updateItem = (i: number, field: string, val: string) => {
    const items = data.items.map((it, idx) =>
      idx === i ? ({ ...it, [field]: val } as ServiceItem) : it,
    );
    onChange({ ...data, items });
  };

  const removeItem = (i: number) =>
    onChange({ ...data, items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div>
      {inp("Überschrift", data.title, (v) => onChange({ ...data, title: v }))}
      {area("Beschreibung", data.description, (v) =>
        onChange({ ...data, description: v }),
      )}
      <p className="adm-sub">Leistungen</p>
      {data.items.map((it, i) => (
        <div key={it.id} className="adm-card">
          <div className="adm-card-header">
            <strong>{it.title || `Leistung ${i + 1}`}</strong>
            <button className="adm-btn-danger" onClick={() => removeItem(i)}>
              Löschen
            </button>
          </div>
          {inp("Titel", it.title, (v) => updateItem(i, "title", v))}
          {area("Beschreibung", it.description, (v) =>
            updateItem(i, "description", v),
          )}
          <ImgInp
            label="Bild-URL"
            value={it.image}
            spec={CARD_IMAGE}
            onChange={(v) => updateItem(i, "image", v)}
          />
        </div>
      ))}
      <button className="adm-btn-add" onClick={addItem}>
        + Leistung hinzufügen
      </button>
    </div>
  );
}

function ContactEditor({
  data,
  onChange,
}: {
  data: ContactContent;
  onChange: (d: ContactContent) => void;
}) {
  const set = (field: string) => (v: string) =>
    onChange({ ...data, [field]: v } as ContactContent);

  const addHour = () =>
    onChange({ ...data, hours: [...data.hours, { day: "", time: "" }] });

  const updateHour = (i: number, field: keyof HourEntry, val: string) => {
    const hours = data.hours.map((h, idx) =>
      idx === i ? { ...h, [field]: val } : h,
    );
    onChange({ ...data, hours });
  };

  const removeHour = (i: number) =>
    onChange({ ...data, hours: data.hours.filter((_, idx) => idx !== i) });

  return (
    <div>
      {inp("Praxisname", data.name, set("name"))}
      {inp("Straße", data.address, set("address"))}
      {inp("PLZ + Ort", data.city, set("city"))}
      {inp("Telefon", data.phone, set("phone"), "05572-424 054")}
      {inp("Fax", data.fax, set("fax"))}
      {inp("E-Mail", data.email, set("email"), "hallo@…")}
      {inp(
        "Google Maps Embed-URL",
        data.mapEmbed,
        set("mapEmbed"),
        "https://www.google.com/maps/embed?pb=…",
      )}

      <p className="adm-sub">Öffnungszeiten</p>
      {data.hours.map((h, i) => (
        <div key={i} className="adm-row">
          {inp("Tag", h.day, (v) => updateHour(i, "day", v), "Mo–Do")}
          {inp("Zeit", h.time, (v) => updateHour(i, "time", v), "08:00–12:00")}
          <button className="adm-btn-danger" onClick={() => removeHour(i)}>
            ✕
          </button>
        </div>
      ))}
      <button className="adm-btn-add" onClick={addHour}>
        + Zeile hinzufügen
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ main Admin

export default function Admin() {
  const [authed, setAuthed] = useState(
    () => !!sessionStorage.getItem("admin-token"),
  );
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [content, setContent] = useState<SiteContent>(EMPTY);
  const [section, setSection] = useState<AdminSection>("hero");
  // Publishing stays locked until the live content has loaded, so a failed
  // load can never overwrite the website with the empty template.
  const [loadState, setLoadState] = useState<"loading" | "ok" | "error">(
    "loading",
  );
  const [publishing, setPublishing] = useState(false);
  const [pubOk, setPubOk] = useState(false);
  const [pubErr, setPubErr] = useState<string | null>(null);

  const fetchContent = () => {
    setLoadState("loading");
    fetch("/api/content")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d: unknown) => {
        const c = (d as { record?: SiteContent }).record ?? (d as SiteContent);
        if (!c || typeof c !== "object" || !("nav" in c) || !("contact" in c))
          throw new Error("Ungültige Inhalte");
        setContent(c);
        setLoadState("ok");
      })
      .catch((err: unknown) => {
        console.error("Inhalte konnten nicht geladen werden:", err);
        setLoadState("error");
      });
  };

  React.useEffect(() => {
    if (authed) fetchContent();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = async () => {
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) {
        setPwError("Falsches Passwort.");
        return;
      }
      const { token } = (await res.json()) as { token: string };
      sessionStorage.setItem("admin-token", token);
      setAuthed(true);
      setPwError("");
      fetchContent();
    } catch {
      setPwError("Verbindungsfehler.");
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "content.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDraft = () => {
    if (window.confirm("Inhalt neu laden?")) {
      fetchContent();
    }
  };

  const logout = () => {
    sessionStorage.removeItem("admin-token");
    setAuthed(false);
    setPw("");
    setPwError("");
  };

  const publish = async () => {
    if (loadState !== "ok") return;
    setPublishing(true);
    try {
      const token = sessionStorage.getItem("admin-token") ?? "";
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(content),
      });
      if (res.status === 401) {
        sessionStorage.removeItem("admin-token");
        setAuthed(false);
        setPwError("Ihre Sitzung ist abgelaufen. Bitte erneut anmelden.");
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? `HTTP ${res.status}`);
      }
      setPubOk(true);
      setTimeout(() => setPubOk(false), 3000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unbekannter Fehler";
      setPubErr(message);
      setTimeout(() => setPubErr(null), 4000);
    } finally {
      setPublishing(false);
    }
  };

  const update =
    <K extends keyof SiteContent>(key: K) =>
    (val: SiteContent[K]) =>
      setContent((prev) => ({ ...prev, [key]: val }));

  // ---- Login screen
  if (!authed) {
    return (
      <div className="adm-login">
        <div className="adm-login-box">
          <h1>Admin-Bereich</h1>
          <label className="adm-label">
            Passwort
            <input
              className="adm-input"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void login()}
            />
          </label>
          {pwError && <p className="adm-error">{pwError}</p>}
          <button className="adm-btn-primary" onClick={() => void login()}>
            Anmelden
          </button>
        </div>
      </div>
    );
  }

  // ---- Editor
  return (
    <div className="adm-wrap">
      <header className="adm-header">
        <span className="adm-logo">⚙ Admin</span>
        <div className="adm-actions">
          {pubOk && <span className="adm-saved">✓ veröffentlicht</span>}
          {pubErr && (
            <span style={{ color: "#c0392b", fontSize: "0.85rem" }}>
              ✗ Veröffentlichen fehlgeschlagen: {pubErr}
            </span>
          )}
          <button
            className="adm-btn-primary"
            onClick={() => void publish()}
            disabled={publishing || loadState !== "ok"}
          >
            {publishing ? "…" : "↑ Veröffentlichen"}
          </button>
          <button className="adm-btn-secondary" onClick={exportJson}>
            ↓ JSON
          </button>
          <button className="adm-btn-ghost" onClick={resetDraft}>
            Zurücksetzen
          </button>
          <a href="/" className="adm-btn-ghost">
            Website
          </a>
          <button className="adm-btn-ghost" onClick={logout}>
            Abmelden
          </button>
        </div>
      </header>

      <div className="adm-body">
        <nav className="adm-sidebar">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              className={`adm-nav-item${section === s.key ? " active" : ""}`}
              onClick={() => setSection(s.key)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <main className="adm-main">
          {loadState === "loading" && <p className="adm-hint">Inhalte werden geladen…</p>}
          {loadState === "error" && (
            <p className="adm-error">
              Die aktuellen Inhalte konnten nicht geladen werden. Veröffentlichen
              ist gesperrt, damit die Website nicht überschrieben wird.{" "}
              <button className="adm-btn-secondary" onClick={fetchContent}>
                Erneut laden
              </button>
            </p>
          )}
          <p className="adm-hint">
            Änderungen werden erst mit "↑ Veröffentlichen" gespeichert und sind
            dann sofort live. Ungespeicherte Änderungen gehen beim Neuladen der
            Seite verloren.
          </p>

          {section === "nav" && (
            <NavEditor data={content.nav} onChange={update("nav")} />
          )}
          {section === "hero" && (
            <HeroEditor data={content.hero} onChange={update("hero")} />
          )}
          {section === "team" && (
            <TeamEditor data={content.team} onChange={update("team")} />
          )}
          {section === "services" && (
            <ServicesEditor
              data={content.services}
              onChange={update("services")}
            />
          )}
          {section === "contact" && (
            <ContactEditor
              data={content.contact}
              onChange={update("contact")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
