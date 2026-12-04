import React from "react";
import { Link, useParams } from "react-router-dom";
import usePublicContent from "../hooks/usePublicContent";

function DetailSection({ title, children }) {
  if (!children || (Array.isArray(children) && children.length === 0)) return null;
  return (
    <section className="project-detail-section">
      <h2>{title}</h2>
      {Array.isArray(children)
        ? <ul>{children.map((item) => <li key={item}>{item}</li>)}</ul>
        : <p>{children}</p>}
    </section>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { items, loading, error } = usePublicContent("projects");
  const project = items.find((item) => item.slug === slug);

  if (loading && !project) return <main className="page-shell content-wrap"><p role="status">Loading project…</p></main>;
  if (!project) {
    return (
      <main className="page-shell content-wrap">
        {error && <p className="content-status" role="alert">Published project details are unavailable. Please try again later.</p>}
        <span className="section-index">PROJECT / NOT FOUND</span>
        <h1>Project not<br /><em>available.</em></h1>
        <Link className="text-link" to="/project">Back to selected work <span aria-hidden="true">↗</span></Link>
      </main>
    );
  }

  const details = project.payload;
  const externalLinks = [
    ["GitHub repository", details.githubUrl],
    ["Live demonstration", details.liveUrl],
    ["Documentation", details.documentationUrl]
  ].filter(([, url]) => url);

  return (
    <main className="page-shell content-wrap project-detail-page">
      <Link className="text-link project-back-link" to="/project">← All projects</Link>
      <header className="page-intro">
        <span className="section-index">{details.category || "PROJECT"} / CASE STUDY</span>
        <h1>{project.title}</h1>
        <p>{details.shortDescription}</p>
        {externalLinks.length > 0 && (
          <div className="project-external-links">
            {externalLinks.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>)}
          </div>
        )}
      </header>
      {details.imageUrl && <img className="project-detail-hero" src={details.imageUrl} alt={`${project.title} project`} />}
      <div className="project-detail-grid">
        <div>
          <DetailSection title="Overview">{details.overview}</DetailSection>
          <DetailSection title="Problem addressed">{details.problem}</DetailSection>
          <DetailSection title="Proposed solution">{details.solution}</DetailSection>
          <DetailSection title="Technical architecture">{details.architecture}</DetailSection>
          <DetailSection title="My contribution">{details.contribution}</DetailSection>
          <DetailSection title="Outcomes and impact">{details.outcomes}</DetailSection>
        </div>
        <aside className="project-detail-aside">
          <DetailSection title="Key features">{details.features}</DetailSection>
          <DetailSection title="Technologies and tools">{details.technologies}</DetailSection>
        </aside>
      </div>
      {(details.screenshots || []).length > 0 && (
        <section className="project-screenshots" aria-label="Project screenshots">
          {details.screenshots.map((src) => <img src={src} alt={`${project.title} screenshot`} loading="lazy" decoding="async" key={src} />)}
        </section>
      )}
    </main>
  );
}
