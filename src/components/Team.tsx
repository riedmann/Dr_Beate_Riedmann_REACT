import React from "react";
import type { TeamContent, TeamMember } from "../types/content";

function TeamCard({ member }: { member: TeamMember }) {
  return (
    <div className="site-card">
      {member.image ? (
        <div
          className="site-card-image"
          style={{ backgroundImage: `url(${member.image})` }}
        />
      ) : (
        <div className="site-card-placeholder">
          <span role="img" aria-label="Ärztin">
            👩‍⚕️
          </span>
        </div>
      )}
      <div className="site-card-body">
        <h3 className="site-card-title">{member.name}</h3>
        {member.role && <p className="site-card-role">{member.role}</p>}
        {member.description && (
          <p className="site-card-text">{member.description}</p>
        )}
      </div>
    </div>
  );
}

export default function Team({ content }: { content: TeamContent }) {
  return (
    <section id="team" className="site-section site-section-dark">
      <div className="site-container">
        <h2 className="site-section-title">{content.title}</h2>
        {content.description && (
          <p className="site-section-desc">{content.description}</p>
        )}
        <div className="site-grid site-grid-3">
          {content.members.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}
