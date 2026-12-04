import React from "react";

const groups = [
  { title: "Software development", items: ["Python", "JavaScript", "TypeScript", "FastAPI", "React", "Next.js"] },
  { title: "Data and platforms", items: ["PostgreSQL", "Oracle", "Supabase", "REST APIs", "Database design"] },
  { title: "Security assessment", items: ["Burp Suite", "OWASP ZAP", "Frida", "MobSF", "Nmap", "Nessus", "Wireshark"] },
  { title: "Systems and operations", items: ["Linux", "Git", "Docker", "Automation", "System administration"] }
];

const AboutCard = () => (
  <section className="skills-section content-wrap">
    <div className="section-heading">
      <span className="section-index">TOOLS & PRACTICE</span>
      <h2>A practical<br /><em>toolkit.</em></h2>
    </div>
    <div className="skills-grid">
      {groups.map((group, index) => (
        <div className="skill-group" key={group.title}>
          <span className="skill-number">0{index + 1}</span>
          <h3>{group.title}</h3>
          <div className="skill-tags">
            {group.items.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default AboutCard;
