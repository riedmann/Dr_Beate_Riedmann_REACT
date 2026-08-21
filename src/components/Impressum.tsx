import React from "react";
import { Link } from "react-router-dom";
import styles from "./Impressum.module.css";

export default function Impressum() {
  return (
    <div>
      <div
        style={{
          background: "#00675D",
          padding: "1rem 2rem",
          fontFamily: "Montserrat, sans-serif",
        }}
      >
        <Link
          to="/"
          style={{
            color: "white",
            textDecoration: "none",
            fontSize: "0.9rem",
            fontWeight: 500,
          }}
        >
          ← Zurück zur Startseite
        </Link>
      </div>

      <div className={styles.impressum}>
        <h1>Impressum</h1>
        <p>
          Informationspflicht laut §5 E-Commerce Gesetz, §14
          Unternehmensgesetzbuch, §63 Gewerbeordnung und Offenlegungspflicht
          laut §25 Mediengesetz.
        </p>
        <p>
          <strong>Frauenzimmer Dornbirn</strong>
          <br />
          Dr. Beate Riedmann &amp; Dr. Sarah Oswald
          <br />
          Riedgasse 2, 3. Stock
          <br />
          6850 Dornbirn, Österreich
        </p>
        <p>
          <strong>Unternehmensgegenstand:</strong> Frauenheilkunde und
          Geburtshilfe
          <br />
          <strong>Tel.:</strong> 05572-424 054
          <br />
          <strong>E-Mail:</strong>{" "}
          <a href="mailto:hallo@frauenzimmerdornbirn.at">
            hallo@frauenzimmerdornbirn.at
          </a>
          <br />
          <strong>Berufsbezeichnung:</strong> Fachärztin für Gynäkologie und
          Geburtshilfe
        </p>

        <h2>EU-Streitschlichtung</h2>
        <p>
          Gemäß Verordnung über Online-Streitbeilegung in
          Verbraucherangelegenheiten (ODR-Verordnung) möchten wir Sie über die
          Online-Streitbeilegungsplattform (OS-Plattform) informieren.
          Verbraucher haben die Möglichkeit, Beschwerden an die Online
          Streitbeilegungsplattform der Europäischen Kommission unter{" "}
          <a href="http://ec.europa.eu/odr" rel="noopener noreferrer">
            http://ec.europa.eu/odr
          </a>{" "}
          zu richten.
        </p>
        <p>
          Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren
          vor einer Verbraucherschlichtungsstelle teilzunehmen.
        </p>

        <h2>Haftung für Inhalte dieser Webseite</h2>
        <p>
          Wir entwickeln die Inhalte dieser Webseite ständig weiter und bemühen
          uns korrekte und aktuelle Informationen bereitzustellen. Leider können
          wir keine Haftung für die Korrektheit aller Inhalte auf dieser
          Webseite übernehmen.
        </p>

        <h2>Urheberrechtshinweis</h2>
        <p>
          Alle Inhalte dieser Webseite (Bilder, Fotos, Texte) unterliegen dem
          Urheberrecht.
        </p>

        <h1>Datenschutzerklärung</h1>

        <h2>Datenschutz</h2>
        <p>
          Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst und
          behandeln Ihre personenbezogenen Daten vertraulich und entsprechend
          der Datenschutz-Grundverordnung (EU) 2016/679 sowie dem
          österreichischen Datenschutzgesetz (DSG).
        </p>

        <h2>Automatische Datenspeicherung</h2>
        <p>
          Wenn Sie unsere Webseite besuchen, speichert unser Webserver
          automatisch Daten (aufgerufene URL, Browser, Betriebssystem,
          IP-Adresse, Datum &amp; Uhrzeit) in Logfiles. Diese werden nach zwei
          Wochen automatisch gelöscht. Rechtsgrundlage: Artikel 6 Absatz 1 f
          DSGVO.
        </p>

        <h2>TLS-Verschlüsselung mit HTTPS</h2>
        <p>
          Wir verwenden HTTPS zur sicheren Datenübertragung (Datenschutz durch
          Technikgestaltung, Artikel 25 Absatz 1 DSGVO).
        </p>

        <h2>Speicherung persönlicher Daten</h2>
        <p>
          Persönliche Daten, die Sie uns elektronisch übermitteln, werden nur
          zum jeweils angegebenen Zweck verwendet, sicher verwahrt und nicht an
          Dritte weitergegeben. Rechtsgrundlage: Artikel 6 Absatz 1 a DSGVO.
        </p>

        <h2>Google Maps Datenschutzerklärung</h2>
        <p>
          Wir verwenden Google Maps der Firma Google LLC (1600 Amphitheatre
          Parkway, Mountain View, CA 94043, USA). Durch die Nutzung der
          Kartenfunktion werden Daten an Google übertragen. Weitere
          Informationen finden Sie unter{" "}
          <a
            href="https://www.google.com/intl/de/policies/privacy/"
            rel="noopener noreferrer"
          >
            https://www.google.com/intl/de/policies/privacy/
          </a>
          .
        </p>

        <h2>Rechte laut Datenschutzgrundverordnung</h2>
        <p>Ihnen stehen grundsätzlich folgende Rechte zu:</p>
        <ul>
          <li>Recht auf Berichtigung (Artikel 16 DSGVO)</li>
          <li>
            Recht auf Löschung („Recht auf Vergessenwerden") (Artikel 17 DSGVO)
          </li>
          <li>Recht auf Einschränkung der Verarbeitung (Artikel 18 DSGVO)</li>
          <li>Recht auf Datenübertragbarkeit (Artikel 20 DSGVO)</li>
          <li>Widerspruchsrecht (Artikel 21 DSGVO)</li>
        </ul>
        <p>
          Wenn Sie glauben, dass die Verarbeitung Ihrer Daten gegen das
          Datenschutzrecht verstößt, können Sie sich bei der{" "}
          <a href="https://www.dsb.gv.at/" rel="noopener noreferrer">
            Datenschutzbehörde Österreich
          </a>{" "}
          beschweren.
        </p>
      </div>
    </div>
  );
}
