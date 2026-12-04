import React from "react";
import { Link } from "react-router-dom";

const projects = [
  {
    number: "01",
    type: "PRIVACY / SECURE REPORTING",
    name: "GlobaLeaks Rizeon",
    description: "Exploring privacy-conscious reporting workflows through the GlobaLeaks open-source platform.",
    href: "https://github.com/Gashaw512/globaleaks-rizeon",
    note: "OPEN SOURCE"
  },
  {
    number: "02",
    type: "BUSINESS SOFTWARE / WEB",
    name: "LiyuGebeta",
    description: "A web experience shaped around a connected, multi-industry ERP concept.",
    href: "https://github.com/Gashaw512/LiyuGebeta",
    note: "PRODUCT CONCEPT"
  },
  {
    number: "03",
    type: "ANDROID / APPLICATION SECURITY",
    name: "burp-frame",
    description: "A Python command-line toolkit for bringing Android assessment workflows together.",
    href: "https://github.com/Gashaw512/burp-frame",
    note: "PYTHON TOOLING"
  }
];

const HomeAbout = () => (
  <>
    <section className="intro-section content-wrap" id="perspective">
      <div className="section-heading">
        <span className="section-index">01 / PERSPECTIVE</span>
        <h2>Good engineering<br />begins with <em>understanding.</em></h2>
      </div>
      <div className="intro-text">
        <p className="intro-lead">
          The work starts before the code. It starts with the problem, the people around it, and the conditions a solution has to work within.
        </p>
        <p>
          My interests connect software engineering, cybersecurity, data, and systems administration. I care about clear workflows, reliable information, considered access, and software that can be maintained after its first release.
        </p>
        <Link to="/about" className="text-link">A closer look at my approach <span aria-hidden="true">↗</span></Link>
      </div>
    </section>

    <section className="work-section content-wrap">
      <div className="work-heading">
        <div>
          <span className="section-index">02 / SELECTED WORK</span>
          <h2>Built around<br /><em>real questions.</em></h2>
        </div>
        <Link to="/project" className="text-link">View all projects <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="featured-projects">
        {projects.map((project) => (
          <a className="featured-card" href={project.href} target="_blank" rel="noreferrer" key={project.number}>
            <div className="featured-card-top"><span>{project.number} / 03</span><span className="card-arrow" aria-hidden="true">↗</span></div>
            <span className="project-type">{project.type}</span>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <div className="featured-card-foot"><span>{project.note}</span><span>VIEW PROJECT ↗</span></div>
          </a>
        ))}
      </div>
    </section>

    <section className="beyond-section">
      <div className="content-wrap beyond-inner">
        <span className="section-index">03 / BEYOND THE CODE</span>
        <div>
          <h2>Technology should<br />make a difference <em>somewhere.</em></h2>
          <p>
            I am interested in how systems evolve, how engineering choices affect people and organizations, and how useful products grow from real operational needs. I also enjoy exploring emerging technologies and ideas that could help address challenges in Ethiopia's technology ecosystem.
          </p>
          <Link to="/contact" className="button-primary">Start a conversation <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  </>
);
export default HomeAbout;
