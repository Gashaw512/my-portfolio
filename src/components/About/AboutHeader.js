import React from "react";

const AboutHeader = () => (
  <div className="about-page-intro content-wrap">
    <div className="about-heading-meta">
      <span className="section-index">ABOUT / APPROACH</span>
      <span>02 — THE HUMAN VARIABLE</span>
    </div>
    <h1>Curious about<br /><em>how things work.</em></h1>
    <div className="about-copy">
      <p className="about-lead">
        I’m Gashaw Kidanu. My work and interests connect software engineering, cybersecurity, data, and the systems that support everyday operations.
      </p>
      <p>
        I enjoy moving between the wider problem and the technical details: understanding a need, thinking through the architecture, building a working solution, and examining how it behaves. Security, reliability, and usability belong in that process from the beginning.
      </p>
      <p>
        I’m drawn to projects where technology can make complicated work clearer, information easier to use, and services more dependable. I value practical decisions, honest evaluation, and learning through building.
      </p>
    </div>
    <div className="about-principles">
      <div data-reveal><span>01</span><strong>Understand the context</strong><p>Start with the people, constraints, and problem.</p></div>
      <div data-reveal><span>02</span><strong>Build with intention</strong><p>Choose approaches that are useful and maintainable.</p></div>
      <div data-reveal><span>03</span><strong>Question the result</strong><p>Test assumptions and improve what does not hold up.</p></div>
    </div>
  </div>
);
export default AboutHeader;
