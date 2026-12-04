import React from "react";

const projects = [
  {
    number: "01",
    category: "PRIVACY / SECURE REPORTING",
    title: "GlobaLeaks Rizeon",
    description: "Work centered on GlobaLeaks, an open-source whistleblowing platform. The project connects with my interest in privacy-conscious systems and clear, secure reporting workflows.",
    href: "https://github.com/Gashaw512/globaleaks-rizeon",
    action: "Explore repository",
    detail: "PLATFORM / PRIVACY"
  },
  {
    number: "02",
    category: "WEB / BUSINESS SOFTWARE",
    title: "LiyuGebeta",
    description: "A public-facing web experience for a multi-industry ERP concept, exploring how business operations across sectors can connect through a shared digital platform.",
    href: "https://github.com/Gashaw512/LiyuGebeta",
    action: "Explore repository",
    detail: "WEB / PRODUCT CONCEPT"
  },
  {
    number: "03",
    category: "WEB / MARKETPLACE",
    title: "Key2Key",
    description: "A web-based property and vehicle marketplace concept, focused on making listings and discovery more organized and accessible.",
    href: null,
    action: "Private project",
    detail: "WEB / MARKETPLACE"
  },
  {
    number: "04",
    category: "WEB / POINT OF SALE",
    title: "Liyu POS",
    description: "Point-of-sale and business operations software shaped around Ethiopian retail and hospitality needs, including inventory, shift reconciliation, reporting, and offline-friendly workflows.",
    href: "https://github.com/Gashaw512/liyu-pos",
    action: "Explore repository",
    detail: "NEXT.JS / TYPESCRIPT / SUPABASE"
  },
  {
    number: "05",
    category: "ENTERPRISE / FRAUD OPERATIONS",
    title: "EFM-FIR",
    description: "An incident management application focused on structured records, investigation workflows, reporting, and access control. It remains under development and is not presented as an approved production system.",
    href: "https://github.com/Gashaw512/EFM-FIR",
    action: "Explore repository",
    detail: "FASTAPI / REACT / POSTGRESQL"
  },
  {
    number: "06",
    category: "PYTHON / ANDROID SECURITY",
    title: "burp-frame",
    description: "A command-line toolkit that brings recurring Android application assessment workflows together for authorized security testing.",
    href: "https://github.com/Gashaw512/burp-frame",
    action: "Explore repository",
    detail: "PYTHON / ANDROID TOOLING"
  }
];

const Projects = () => (
  <div className="page-shell content-wrap">
    <header className="page-intro">
      <span className="section-index">SELECTED WORK / PROJECT INDEX</span>
      <h1>Ideas made<br /><em>tangible.</em></h1>
      <p>A selection of software and security projects. Each reflects a question, a practical need, or a system I wanted to understand more deeply.</p>
      <div className="project-index-note"><span>06 PROJECTS</span><span>SOFTWARE / SECURITY / SYSTEMS</span></div>
    </header>
    <div className="project-grid">
      {projects.map((project) => (
        <article className="project-tile" key={project.number}>
          <div className="tile-top"><span>PROJECT {project.number}</span><span className="tile-mark" aria-hidden="true">↗</span></div>
          <span className="project-type">{project.category}</span>
          <h2>{project.title}</h2>
          <p>{project.description}</p>
          <div className="project-tile-foot">
            <span className="project-detail">{project.detail}</span>
            {project.href ? (
              <a href={project.href} target="_blank" rel="noreferrer" className="text-link">{project.action} <span aria-hidden="true">↗</span></a>
            ) : <span className="private-label">{project.action}</span>}
          </div>
        </article>
      ))}
    </div>
  </div>
);
export default Projects;
