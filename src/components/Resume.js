import React from "react";
import { useEffect, useState } from "react";

const Resume = () => {
  const [cvState, setCvState] = useState("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/cv?metadata=1", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 404) return null;
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "The latest CV could not be checked.");
        return result;
      })
      .then((result) => {
        if (!active) return;
        setCvState(result ? "available" : "missing");
      })
      .catch(() => {
        if (active) setCvState("unavailable");
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="resume-section content-wrap">
      <header className="page-intro resume-intro">
        <span className="section-index">BACKGROUND / CV</span>
        <h1>A little more<br /><em>on paper.</em></h1>
        <p>A concise overview of my professional experience, technical interests, and education.</p>
        {cvState === "loading" && <p className="content-status" role="status">Checking for the latest CV…</p>}
        {cvState === "missing" && <p className="content-status" role="status">No CV has been published yet. Please check back soon.</p>}
        {cvState === "unavailable" && <p className="content-status" role="status">The CV is temporarily unavailable. Please try again later.</p>}
        {cvState === "available" && (
          <a className="button-primary resume-download" href="/api/cv?download=1" target="_blank" rel="noreferrer">
            Download CV <span aria-hidden="true">↓</span>
          </a>
        )}
      </header>
      {cvState === "available" && (
        <div className="resume-preview">
          <div className="resume-preview-label"><span>CURRICULUM VITAE</span><span>PDF DOCUMENT</span></div>
          <iframe title="Gashaw Kidanu curriculum vitae" src="/api/cv" loading="lazy" />
        </div>
      )}
    </section>
  );
};
export default Resume;
