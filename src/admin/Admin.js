import React, { useState, useEffect, useCallback } from "react";
import "./admin.css";

// Change this password. Note: it is embedded in the JS bundle (visible in source),
// so this protects against accidental edits only — not against determined attackers.
const ADMIN_PASSWORD = "praxis2024";
const DRAFT_KEY = "drbeate_site_draft";
const AUTH_KEY = "drbeate_admin_auth";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------------------------------------------------------------------------
// Hero editor
// ---------------------------------------------------------------------------
function HeroEditor({ data, onChange }) {
  const updateSlide = (idx, field, value) => {
    const slides = data.slides.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s,
    );
    onChange({ ...data, slides });
  };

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

  const removeSlide = (idx) =>
    onChange({ ...data, slides: data.slides.filter((_, i) => i !== idx) });

  return (
    <div>
      <h2 className="adm-section-title">Hero / Startseite</h2>
      <div className="adm-info-bar">
        <span role="img" aria-label="Tipp">
          💡
        </span>{" "}
        Tipp: Fügen Sie eine Bild-URL ein (z.B. von Ihrem Webserver oder einem
        Bildhosting-Dienst). Ohne Bild wird ein grüner Hintergrund angezeigt.
      </div>

      {data.slides.map((slide, idx) => (
        <div className="adm-card" key={slide.id}>
          <div className="adm-card-header">
            <h3>Slide {idx + 1}</h3>
            {data.slides.length > 1 && (
              <button
                className="adm-btn adm-btn-danger"
                onClick={() => removeSlide(idx)}
              >
                Entfernen
              </button>
            )}
          </div>

          <div className="adm-form-group">
            <label>Titel</label>
            <input
              type="text"
              value={slide.title}
              onChange={(e) => updateSlide(idx, "title", e.target.value)}
              placeholder="Dr. Beate Riedmann"
            />
          </div>

          <div className="adm-form-group">
            <label>Haupttext</label>
            <input
              type="text"
              value={slide.maintext}
              onChange={(e) => updateSlide(idx, "maintext", e.target.value)}
              placeholder="Ihre Frauenärztin in Dornbirn"
            />
          </div>

          <div className="adm-form-group">
            <label>Untertext</label>
            <input
              type="text"
              value={slide.subtext}
              onChange={(e) => updateSlide(idx, "subtext", e.target.value)}
              placeholder="Frauenheilkunde und Geburtshilfe"
            />
          </div>

          <div className="adm-form-group">
            <label>Hintergrundbild (URL)</label>
            <input
              type="url"
              value={slide.image}
              onChange={(e) => updateSlide(idx, "image", e.target.value)}
              placeholder="https://example.com/bild.jpg"
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-checkbox-label">
              <input
                type="checkbox"
                checked={slide.dark}
                onChange={(e) => updateSlide(idx, "dark", e.target.checked)}
              />
              Dunkle Überlagerung für bessere Lesbarkeit
            </label>
          </div>
        </div>
      ))}

      <div className="adm-add-row">
        <button className="adm-btn adm-btn-secondary" onClick={addSlide}>
          + Slide hinzufügen
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Team editor
// ---------------------------------------------------------------------------
function TeamEditor({ data, onChange }) {
  const updateMember = (idx, field, value) => {
    const members = data.members.map((m, i) =>
      i === idx ? { ...m, [field]: value } : m,
    );
    onChange({ ...data, members });
  };

  const addMember = () =>
    onChange({
      ...data,
      members: [
        ...data.members,
        { id: uid(), name: "", role: "", description: "", image: "" },
      ],
    });

  const removeMember = (idx) =>
    onChange({ ...data, members: data.members.filter((_, i) => i !== idx) });

  return (
    <div>
      <h2 className="adm-section-title">Team</h2>

      <div className="adm-card">
        <div className="adm-form-group">
          <label>Abschnittstitel</label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => onChange({ ...data, title: e.target.value })}
          />
        </div>
        <div className="adm-form-group">
          <label>Einleitungstext</label>
          <textarea
            value={data.description}
            onChange={(e) => onChange({ ...data, description: e.target.value })}
          />
        </div>
      </div>

      {data.members.map((m, idx) => (
        <div className="adm-card" key={m.id}>
          <div className="adm-card-header">
            <h3>{m.name || `Teammitglied ${idx + 1}`}</h3>
            <button
              className="adm-btn adm-btn-danger"
              onClick={() => removeMember(idx)}
            >
              Entfernen
            </button>
          </div>

          <div className="adm-form-group">
            <label>Name</label>
            <input
              type="text"
              value={m.name}
              onChange={(e) => updateMember(idx, "name", e.target.value)}
            />
          </div>
          <div className="adm-form-group">
            <label>Berufsbezeichnung / Rolle</label>
            <input
              type="text"
              value={m.role}
              onChange={(e) => updateMember(idx, "role", e.target.value)}
              placeholder="Fachärztin für Gynäkologie und Geburtshilfe"
            />
          </div>
          <div className="adm-form-group">
            <label>Kurzbeschreibung</label>
            <textarea
              value={m.description}
              onChange={(e) => updateMember(idx, "description", e.target.value)}
            />
          </div>
          <div className="adm-form-group">
            <label>Foto (URL)</label>
            <input
              type="url"
              value={m.image}
              onChange={(e) => updateMember(idx, "image", e.target.value)}
              placeholder="https://example.com/foto.jpg"
            />
          </div>
        </div>
      ))}

      <div className="adm-add-row">
        <button className="adm-btn adm-btn-secondary" onClick={addMember}>
          + Teammitglied hinzufügen
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Services editor
// ---------------------------------------------------------------------------
function ServicesEditor({ data, onChange }) {
  const updateItem = (idx, field, value) => {
    const items = data.items.map((it, i) =>
      i === idx ? { ...it, [field]: value } : it,
    );
    onChange({ ...data, items });
  };

  const addItem = () =>
    onChange({
      ...data,
      items: [
        ...data.items,
        { id: uid(), title: "", description: "", image: "" },
      ],
    });

  const removeItem = (idx) =>
    onChange({ ...data, items: data.items.filter((_, i) => i !== idx) });

  return (
    <div>
      <h2 className="adm-section-title">Leistungen</h2>

      <div className="adm-card">
        <div className="adm-form-group">
          <label>Abschnittstitel</label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => onChange({ ...data, title: e.target.value })}
          />
        </div>
        <div className="adm-form-group">
          <label>Einleitungstext</label>
          <textarea
            value={data.description}
            onChange={(e) => onChange({ ...data, description: e.target.value })}
          />
        </div>
      </div>

      {data.items.map((item, idx) => (
        <div className="adm-card" key={item.id}>
          <div className="adm-card-header">
            <h3>{item.title || `Leistung ${idx + 1}`}</h3>
            <button
              className="adm-btn adm-btn-danger"
              onClick={() => removeItem(idx)}
            >
              Entfernen
            </button>
          </div>

          <div className="adm-form-group">
            <label>Titel</label>
            <input
              type="text"
              value={item.title}
              onChange={(e) => updateItem(idx, "title", e.target.value)}
              placeholder="Schwangerenbetreuung"
            />
          </div>
          <div className="adm-form-group">
            <label>Beschreibung</label>
            <textarea
              value={item.description}
              onChange={(e) => updateItem(idx, "description", e.target.value)}
            />
          </div>
          <div className="adm-form-group">
            <label>Hintergrundbild (URL) — optional</label>
            <input
              type="url"
              value={item.image}
              onChange={(e) => updateItem(idx, "image", e.target.value)}
              placeholder="https://example.com/bild.jpg"
            />
          </div>
        </div>
      ))}

      <div className="adm-add-row">
        <button className="adm-btn adm-btn-secondary" onClick={addItem}>
          + Leistung hinzufügen
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Contact editor
// ---------------------------------------------------------------------------
function ContactEditor({ data, onChange }) {
  const field = (name) => (e) => onChange({ ...data, [name]: e.target.value });

  const updateHour = (idx, key, value) => {
    const hours = data.hours.map((h, i) =>
      i === idx ? { ...h, [key]: value } : h,
    );
    onChange({ ...data, hours });
  };

  const addHour = () =>
    onChange({ ...data, hours: [...data.hours, { day: "", time: "" }] });

  const removeHour = (idx) =>
    onChange({ ...data, hours: data.hours.filter((_, i) => i !== idx) });

  return (
    <div>
      <h2 className="adm-section-title">Kontakt & Öffnungszeiten</h2>

      <div className="adm-card">
        <div className="adm-form-group">
          <label>Praxisname / Arztname</label>
          <input type="text" value={data.name} onChange={field("name")} />
        </div>
        <div className="adm-form-group">
          <label>Straße & Hausnummer</label>
          <input type="text" value={data.address} onChange={field("address")} />
        </div>
        <div className="adm-form-group">
          <label>PLZ & Ort</label>
          <input type="text" value={data.city} onChange={field("city")} />
        </div>
        <div className="adm-form-group">
          <label>Telefon</label>
          <input type="text" value={data.phone} onChange={field("phone")} />
        </div>
        <div className="adm-form-group">
          <label>Fax</label>
          <input type="text" value={data.fax} onChange={field("fax")} />
        </div>
        <div className="adm-form-group">
          <label>E-Mail</label>
          <input type="email" value={data.email} onChange={field("email")} />
        </div>
        <div className="adm-form-group">
          <label>Google Maps Embed-URL</label>
          <input
            type="url"
            value={data.mapEmbed}
            onChange={field("mapEmbed")}
            placeholder="https://www.google.com/maps/embed?pb=..."
          />
          <small
            style={{
              color: "#94a3b8",
              fontSize: "0.78rem",
              marginTop: "0.3rem",
              display: "block",
            }}
          >
            Google Maps → „Teilen" → „Karte einbetten" → Link kopieren
          </small>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-header">
          <h3>Öffnungszeiten</h3>
          <button className="adm-btn adm-btn-secondary" onClick={addHour}>
            + Zeile
          </button>
        </div>
        {data.hours.map((h, idx) => (
          <div className="adm-hours-row" key={idx}>
            <input
              type="text"
              value={h.day}
              onChange={(e) => updateHour(idx, "day", e.target.value)}
              placeholder="Montag"
            />
            <input
              type="text"
              value={h.time}
              onChange={(e) => updateHour(idx, "time", e.target.value)}
              placeholder="08:00 – 12:00"
            />
            <button
              className="adm-btn adm-btn-danger"
              onClick={() => removeHour(idx)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Admin component
// ---------------------------------------------------------------------------
const SECTIONS = [
  { key: "hero", label: "🖼  Hero / Startseite" },
  { key: "team", label: "👥  Team" },
  { key: "services", label: "⚕️  Leistungen" },
  { key: "contact", label: "📞  Kontakt & Zeiten" },
];

const EMPTY = {
  nav: { title: "Dr. Beate Riedmann", links: [] },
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
  team: { title: "", description: "", members: [] },
  services: { title: "", description: "", items: [] },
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

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [section, setSection] = useState("hero");
  const [content, setContent] = useState(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const loadContent = useCallback(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        setContent(JSON.parse(draft));
        setHasDraft(true);
        return;
      } catch (_) {}
    }
    fetch("/content.json")
      .then((r) => r.json())
      .then(setContent)
      .catch(() => setContent(EMPTY));
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_KEY) === "1") {
      setAuthed(true);
      loadContent();
    }
  }, [loadContent]);

  const login = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "1");
      setAuthed(true);
      loadContent();
    } else {
      alert("Falsches Passwort. Bitte versuchen Sie es erneut.");
    }
  };

  const saveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
    setHasDraft(true);
    setSaveMsg("✓ Gespeichert");
    setTimeout(() => setSaveMsg(""), 2500);
  };

  const discardDraft = () => {
    if (
      window.confirm(
        "Entwurf verwerfen? Alle nicht veröffentlichten Änderungen gehen verloren.",
      )
    ) {
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
      fetch("/content.json")
        .then((r) => r.json())
        .then(setContent)
        .catch(() => setContent(EMPTY));
    }
  };

  const exportJSON = () => {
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

  const logout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthed(false);
    setContent(null);
    setPassword("");
  };

  // ---- Login screen ----
  if (!authed) {
    return (
      <div className="adm-login">
        <div className="adm-login-box">
          <h1>Admin-Bereich</h1>
          <p>Melden Sie sich an, um die Inhalte der Website zu bearbeiten.</p>
          <form onSubmit={login}>
            <div className="adm-form-group">
              <label>Passwort</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="adm-btn adm-btn-primary adm-btn-full"
            >
              Anmelden
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="adm-overlay" style={{ padding: "2rem" }}>
        Lade Inhalte…
      </div>
    );
  }

  const update = (key) => (val) => setContent({ ...content, [key]: val });

  return (
    <div className="adm-overlay">
      {/* Header */}
      <div className="adm-header">
        <h1>Website-Admin — Dr. Beate Riedmann</h1>
        <div className="adm-header-actions">
          {saveMsg && (
            <span className="adm-btn adm-btn-success">{saveMsg}</span>
          )}
          <button className="adm-btn adm-btn-secondary" onClick={saveDraft}>
            Entwurf speichern
          </button>
          {hasDraft && (
            <button className="adm-btn adm-btn-danger" onClick={discardDraft}>
              Entwurf verwerfen
            </button>
          )}
          <button className="adm-btn adm-btn-export" onClick={exportJSON}>
            <span role="img" aria-label="herunterladen">
              ⬇
            </span>{" "}
            content.json exportieren
          </button>
          <button className="adm-btn adm-btn-secondary" onClick={logout}>
            Abmelden
          </button>
        </div>
      </div>

      {/* Draft notice */}
      {hasDraft && (
        <div className="adm-draft-bar">
          <span role="img" aria-label="Bearbeitung">
            ✏️
          </span>{" "}
          Sie bearbeiten einen lokalen Entwurf. Klicken Sie auf „content.json
          exportieren", ersetzen Sie die Datei{" "}
          <strong>public/content.json</strong> und deployen Sie die Website neu,
          damit die Änderungen live gehen.
        </div>
      )}

      <div className="adm-layout">
        {/* Sidebar */}
        <nav className="adm-sidebar">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              className={section === s.key ? "active" : ""}
              onClick={() => setSection(s.key)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Main content */}
        <main className="adm-content">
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
