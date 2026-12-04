import React from "react";
import pdf from "../Assets/Gashaw_Kidanu_CV.pdf";

const Resume = () => (
  <section className="resume-section content-wrap">
    <header className="page-intro resume-intro">
      <span className="section-index">BACKGROUND / CV</span>
      <h1>A little more<br /><em>on paper.</em></h1>
      <p>A concise overview of my professional experience, technical interests, and education.</p>
      <a className="button-primary resume-download" href={pdf} target="_blank" rel="noreferrer" download>
        Download CV <span aria-hidden="true">↓</span>
      </a>
    </header>
    <div className="resume-preview">
      <div className="resume-preview-label"><span>CURRICULUM VITAE</span><span>PDF DOCUMENT</span></div>
      <iframe title="Gashaw Kidanu curriculum vitae" src={pdf} loading="lazy" />
    </div>
  </section>
);
export default Resume;
