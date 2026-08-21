import React from "react";

export default function Contact({ content }) {
  if (!content) return null;

  return (
    <section id="contact" className="site-section site-section-teal">
      <div className="site-container">
        <h2 className="site-section-title">{content.name}</h2>

        <div className="site-contact-grid">
          <div className="site-contact-info">
            {(content.address || content.city) && (
              <div className="site-contact-item">
                <strong>Adresse</strong>
                {content.address && <p>{content.address}</p>}
                {content.city && <p>{content.city}</p>}
              </div>
            )}

            {content.phone && (
              <div className="site-contact-item">
                <strong>Telefon</strong>
                <p>
                  <a href={`tel:${content.phone.replace(/[\s-]/g, "")}`}>
                    {content.phone}
                  </a>
                </p>
              </div>
            )}

            {content.fax && (
              <div className="site-contact-item">
                <strong>Fax</strong>
                <p>{content.fax}</p>
              </div>
            )}

            {content.email && (
              <div className="site-contact-item">
                <strong>E-Mail</strong>
                <p>
                  <a href={`mailto:${content.email}`}>{content.email}</a>
                </p>
              </div>
            )}

            {content.hours && content.hours.length > 0 && (
              <div className="site-contact-item">
                <strong>Öffnungszeiten</strong>
                <table className="site-hours-table">
                  <tbody>
                    {content.hours.map((h, i) => (
                      <tr key={i}>
                        <td>{h.day}</td>
                        <td>{h.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            {content.mapEmbed ? (
              <div className="site-contact-map">
                <iframe
                  src={content.mapEmbed}
                  title="Standort der Praxis"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="site-contact-map-placeholder">
                <p>
                  {content.address && (
                    <>
                      {content.address}
                      <br />
                    </>
                  )}
                  {content.city}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
