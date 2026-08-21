import React from "react";
import type { ServicesContent, ServiceItem } from "../types/content";

function ServiceCard({ item }: { item: ServiceItem }) {
  if (item.image) {
    return (
      <div className="site-service-card">
        <div
          className="site-service-card-image"
          style={{ backgroundImage: `url(${item.image})` }}
        >
          <div className="site-service-overlay">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="site-service-no-image">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </div>
  );
}

export default function Services({ content }: { content: ServicesContent }) {
  return (
    <section id="services" className="site-section site-section-light">
      <div className="site-container">
        <h2 className="site-section-title">{content.title}</h2>
        {content.description && (
          <p className="site-section-desc">{content.description}</p>
        )}
        <div className="site-grid site-grid-2">
          {content.items.map((item) => (
            <ServiceCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
