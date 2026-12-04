import React from "react";

const groups = [
  { title: "Software development", note: "Building applications and services", items: ["Python", "JavaScript", "TypeScript", "FastAPI", "React", "Next.js"] },
  { title: "Data and platforms", note: "Working with information and APIs", items: ["PostgreSQL", "Oracle", "Supabase", "REST APIs", "Database design"] },
  { title: "Security assessment", note: "Understanding application behavior", items: ["Burp Suite", "OWASP ZAP", "Frida", "MobSF", "Nmap", "Nessus", "Wireshark"] },
  { title: "Systems and operations", note: "Working across environments", items: ["Linux", "Git", "Docker", "Automation", "System administration"] }
];

const AboutCard = () => (
  <section className="skills-section content-wrap">
    <div className="section-heading">
      <span className="section-index">TOOLS / PRACTICE</span>
      <h2>Tools are useful.<br /><em>Understanding matters.</em></h2>
      <p className="skills-intro">A selection of technologies I use or explore across development, security, and systems work. The right tool depends on the problem.</p>
    </div>
    <div className="skills-grid">
      {groups.map((group, index) => (
        <div className="skill-group" key={group.title}>
          <span className="skill-number">0{index + 1}</span>
          <h3>{group.title}</h3>
          <p>{group.note}</p>
          <div className="skill-tags">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
        </div>
      ))}
    </div>
  </section>
);
export default AboutCard;
