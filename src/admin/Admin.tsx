import React, { useState, useEffect, useCallback } from "react";
import "./admin.css";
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
const ADMIN_PASSWORD =
  (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) ?? "";
const DRAFT_KEY = "drbeate_site_draft";
const AUTH_KEY = "drbeate_admin_auth";
const JSONBIN_ID_KEY = "drbeate_jsonbin_id";
const JSONBIN_KEY_KEY = "drbeate_jsonbin_key";

type AdminSection =
  | "nav"
  | "hero"
  | "team"
  | "services"
  | "contact"
  | "settings";

const SECTIONS: { key: AdminSection; label: string }[] = [
  { key: "nav", label: "Navigation" },
  { key: "hero", label: "Hero / Slider" },
  { key: "team", label: "Team" },
  { key: "services", label: "Leistungen" },
  { key: "contact", label: "Kontakt" },
  { key: "settings", label: "⚙ JSONBin" },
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
          {inp(
            "Bild-URL",
            s.image,
            (v) => updateSlide(i, "image", v),
            "https://…",
          )}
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
          {inp(
            "Bild-URL",
            m.image,
            (v) => updateMember(i, "image", v),
            "https://…",
          )}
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
          {inp(
            "Bild-URL",
            it.image,
            (v) => updateItem(i, "image", v),
            "https://…",
          )}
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

// ----------------------------------------------------------------- settings

function SettingsEditor({
  binId,
  masterKey,
  onSave,
}: {
  binId: string;
  masterKey: string;
  onSave: (id: string, key: string) => void;
}) {
  const [id, setId] = useState(binId);
  const [key, setKey] = useState(masterKey);
  const [ok, setOk] = useState(false);

  const save = () => {
    localStorage.setItem(JSONBIN_ID_KEY, id);
    localStorage.setItem(JSONBIN_KEY_KEY, key);
    onSave(id, key);
    setOk(true);
    setTimeout(() => setOk(false), 2000);
  };

  return (
    <div>
      <p className="adm-hint">
        Registriere dich kostenlos auf{" "}
        <a href="https://jsonbin.io" target="_blank" rel="noopener noreferrer">
          jsonbin.io
        </a>
        , erstelle einen neuen Bin mit deiner <em>content.json</em>, und trage
        Bin-ID sowie Master-Key hier ein. Danach können Änderungen direkt aus
        diesem Admin veröffentlicht werden — ohne Redeploy, sofortige Wirkung.
      </p>

      {inp("Bin ID", id, setId, "64f0a1b2e3b0f5...")}
      {inp("Master Key (X-Master-Key)", key, setKey, "$2b$10$...")}

      {id && (
        <div style={{ marginTop: "1.4rem" }}>
          <p className="adm-sub">
            Vercel — Environment Variable (einmalig setzen)
          </p>
          <code
            style={{
              display: "block",
              background: "#f3f4f6",
              padding: "0.6rem 0.8rem",
              borderRadius: "6px",
              fontSize: "0.82rem",
              wordBreak: "break-all",
            }}
          >
            VITE_CONTENT_URL = https://api.jsonbin.io/v3/b/{id}/latest
          </code>
          <p style={{ fontSize: "0.8rem", marginTop: "0.5rem", opacity: 0.65 }}>
            In Vercel → Settings → Environment Variables eintragen, dann einmal
            deployen. Danach lädt die Website immer live aus JSONBin.
          </p>
        </div>
      )}

      <button
        className="adm-btn-primary"
        style={{ marginTop: "1.4rem" }}
        onClick={save}
      >
        {ok ? "✓ Gespeichert" : "Einstellungen speichern"}
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ main Admin

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [content, setContent] = useState<SiteContent>(EMPTY);
  const [section, setSection] = useState<AdminSection>("hero");
  const [saved, setSaved] = useState(false);
  const [binId, setBinId] = useState(
    () =>
      localStorage.getItem(JSONBIN_ID_KEY) ||
      (import.meta.env.VITE_JSONBIN_ID as string | undefined) ||
      "",
  );
  const [masterKey, setMasterKey] = useState(
    () =>
      localStorage.getItem(JSONBIN_KEY_KEY) ||
      (import.meta.env.VITE_JSONBIN_KEY as string | undefined) ||
      "",
  );
  const [publishing, setPublishing] = useState(false);
  const [pubOk, setPubOk] = useState(false);
  const [pubErr, setPubErr] = useState(false);

  // Load draft and auth on mount
  const loadDraft = useCallback(() => {
    const isAuthed = sessionStorage.getItem(AUTH_KEY) === "1";
    setAuthed(isAuthed);
    if (isAuthed) {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        try {
          setContent(JSON.parse(raw) as SiteContent);
        } catch {
          setContent(EMPTY);
        }
      } else {
        // load live content as starting point
        const id =
          localStorage.getItem(JSONBIN_ID_KEY) ||
          (import.meta.env.VITE_JSONBIN_ID as string | undefined) ||
          "";
        const key =
          localStorage.getItem(JSONBIN_KEY_KEY) ||
          (import.meta.env.VITE_JSONBIN_KEY as string | undefined) ||
          "";
        const url = id
          ? `https://api.jsonbin.io/v3/b/${id}/latest`
          : "/content.json";
        fetch(url, { headers: key ? { "X-Master-Key": key } : {} })
          .then((r) => r.json())
          .then((d: unknown) => {
            const c =
              (d as { record?: SiteContent }).record ?? (d as SiteContent);
            setContent(c);
          })
          .catch(() => setContent(EMPTY));
      }
    }
  }, []);

  useEffect(() => {
    loadDraft();
  }, [loadDraft]);

  const login = () => {
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "1");
      setPwError("");
      loadDraft();
    } else {
      setPwError("Falsches Passwort.");
    }
  };

  const save = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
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
    if (window.confirm("Entwurf verwerfen und live Inhalt neu laden?")) {
      localStorage.removeItem(DRAFT_KEY);
      const url = binId
        ? `https://api.jsonbin.io/v3/b/${binId}/latest`
        : "/content.json";
      fetch(url, { headers: masterKey ? { "X-Master-Key": masterKey } : {} })
        .then((r) => r.json())
        .then((d: unknown) => {
          const c =
            (d as { record?: SiteContent }).record ?? (d as SiteContent);
          setContent(c);
        })
        .catch(() => setContent(EMPTY));
    }
  };

  const publish = async () => {
    if (!binId || !masterKey) {
      setSection("settings");
      return;
    }
    setPublishing(true);
    try {
      const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Master-Key": masterKey,
        },
        body: JSON.stringify(content),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPubOk(true);
      setTimeout(() => setPubOk(false), 3000);
    } catch {
      setPubErr(true);
      setTimeout(() => setPubErr(false), 4000);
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
              onKeyDown={(e) => e.key === "Enter" && login()}
            />
          </label>
          {pwError && <p className="adm-error">{pwError}</p>}
          <button className="adm-btn-primary" onClick={login}>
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
          {saved && <span className="adm-saved">✓ gespeichert</span>}
          {pubOk && <span className="adm-saved">✓ veröffentlicht</span>}
          {pubErr && (
            <span style={{ color: "#c0392b", fontSize: "0.85rem" }}>
              ✗ Fehler — API Key prüfen
            </span>
          )}
          <button className="adm-btn-secondary" onClick={save}>
            Speichern
          </button>
          {binId && masterKey && (
            <button
              className="adm-btn-primary"
              onClick={() => void publish()}
              disabled={publishing}
            >
              {publishing ? "…" : "↑ Veröffentlichen"}
            </button>
          )}
          <button className="adm-btn-secondary" onClick={exportJson}>
            ↓ JSON
          </button>
          <button className="adm-btn-ghost" onClick={resetDraft}>
            Zurücksetzen
          </button>
          <a href="/" className="adm-btn-ghost">
            Website
          </a>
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
          {section !== "settings" && (
            <p className="adm-hint">
              {binId && masterKey
                ? 'Speichern, dann "↑ Veröffentlichen" für sofortige Live-Wirkung ohne Redeploy.'
                : 'Tipp: JSONBin.io unter "⚙ JSONBin" einrichten — dann direkt aus dem Admin veröffentlichen.'}
            </p>
          )}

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
          {section === "settings" && (
            <SettingsEditor
              binId={binId}
              masterKey={masterKey}
              onSave={(id, key) => {
                setBinId(id);
                setMasterKey(key);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
