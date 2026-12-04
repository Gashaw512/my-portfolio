import React from "react";
import { useEffect, useState } from "react";
import pdf from "../Assets/Gashaw_Kidanu_CV.pdf";

const Resume = () => {
  const [cvUrl, setCvUrl] = useState(pdf);
  const [status, setStatus] = useState("");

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
        if (result) setCvUrl("/api/cv");
        else setStatus("The uploaded CV is not available yet. Showing the current published CV file.");
      })
      .catch(() => {
        if (active) setStatus("Could not check for a newer CV. Showing the current published CV file.");
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="resume-section content-wrap">
      <header className="page-intro resume-intro">
        <span className="section-index">BACKGROUND / CV</span>
        <h1>A little more<br /><em>on paper.</em></h1>
        <p>A concise overview of my professional experience, technical interests, and education.</p>
        {status && <p className="content-status" role="status">{status}</p>}
        <a className="button-primary resume-download" href={cvUrl === pdf ? pdf : "/api/cv?download=1"} target="_blank" rel="noreferrer" download={cvUrl === pdf ? true : undefined}>
          Download CV <span aria-hidden="true">↓</span>
        </a>
      </header>
      <div className="resume-preview">
        <div className="resume-preview-label"><span>CURRICULUM VITAE</span><span>PDF DOCUMENT</span></div>
        <iframe title="Gashaw Kidanu curriculum vitae" src={cvUrl} loading="lazy" />
      </div>
    </section>
  );
};
export default Resume;
