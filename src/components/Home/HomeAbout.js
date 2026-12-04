import React from "react";
import { Link } from "react-router-dom";

const projects = [
  {
    number: "01",
    type: "ENTERPRISE SOFTWARE",
    name: "EFM-FIR",
    description: "A structured workspace for fraud incident records, investigation workflows, reporting, and access control.",
    href: "https://github.com/Gashaw512/EFM-FIR",
    label: "View repository"
  },
  {
    number: "02",
    type: "BUSINESS APPLICATION",
    name: "Liyu POS",
    description: "Point-of-sale and operations software shaped around the day-to-day needs of Ethiopian businesses.",
    href: "https://github.com/Gashaw512/liyu-pos",
    label: "View repository"
  },
  {
    number: "03",
    type: "ANDROID SECURITY",
    name: "burp-frame",
    description: "A command-line toolkit for bringing recurring Android application assessment workflows together.",
    href: "https://github.com/Gashaw512/burp-frame",
    label: "View repository"
  }
];

const HomeAbout = () => {
  return (
    <>
      <section className="intro-section content-wrap">
        <div className="section-heading">
          <span className="section-index">01 / PERSPECTIVE</span>
          <h2>Good engineering starts<br /><em>with good questions.</em></h2>
        </div>
        <div className="intro-text">
          <p>
            My work sits where software engineering, cybersecurity, data, and systems meet. I enjoy taking a problem apart, understanding the people and processes around it, and shaping a solution that is useful beyond the first release.
          </p>
          <p>
            I pay attention to the details that make technology dependable: clear workflows, reliable data, considered access, and systems that can be understood and maintained.
          </p>
          <Link to="/about" className="text-link">More about my approach <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="work-section content-wrap">
        <div className="work-heading">
          <div>
            <span className="section-index">02 / SELECTED WORK</span>
            <h2>Things I’ve been<br /><em>working on.</em></h2>
          </div>
          <Link to="/project" className="text-link">All projects <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="featured-projects">
          {projects.map((project) => (
            <a className="featured-card" href={project.href} target="_blank" rel="noreferrer" key={project.number}>
              <div className="featured-card-top">
                <span>{project.number} / 03</span>
                <span className="card-arrow" aria-hidden="true">↗</span>
              </div>
              <span className="project-type">{project.type}</span>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <span className="card-link">{project.label}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="beyond-section">
        <div className="content-wrap beyond-inner">
          <span className="section-index">03 / BEYOND THE CODE</span>
          <div>
            <h2>Technology is only<br />interesting when it <em>matters.</em></h2>
            <p>
              I’m interested in how systems evolve, how engineering choices affect people and organizations, and how useful products grow from real needs. I also enjoy exploring emerging technologies and ideas that could help solve challenges in Ethiopia’s technology ecosystem.
            </p>
            <Link to="/contact" className="button-primary">Start a conversation <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeAbout;
