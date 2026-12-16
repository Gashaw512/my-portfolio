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

function hasDetailContent(value) {
  return Array.isArray(value)
    ? value.some((item) => typeof item === "string" && item.trim().length > 0)
    : typeof value === "string" && value.trim().length > 0;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { items, loading, error } = usePublicContent("projects");
  const { items: articles } = usePublicContent("publications");
  const project = items.find((item) => item.slug === slug);

  if (loading && !project) return <section className="page-shell content-wrap"><p role="status">Loading project…</p></section>;
  if (!project) {
    return (
      <section className="page-shell content-wrap">
        {error && <p className="content-status" role="alert">Published project details are unavailable. Please try again later.</p>}
        <span className="section-index">PROJECT / NOT FOUND</span>
        <h1>Project not<br /><em>available.</em></h1>
        <Link className="text-link" to="/project">Back to selected work <span aria-hidden="true">↗</span></Link>
      </section>
    );
  }

  const details = project.payload || {};
  const externalLinks = [
    ["GitHub repository", details.githubUrl],
    ["Live demonstration", details.liveUrl],
    ["Documentation", details.documentationUrl]
  ].filter(([, url]) => url);
  const primaryDetails = [
    ["Overview", details.overview],
    ["Problem addressed", details.problem],
    ["Proposed solution", details.solution],
    ["Technical architecture", details.architecture],
    ["My contribution", details.contribution],
    ["Outcomes and impact", details.outcomes],
    ["My role", details.role],
    ["Engineering challenges", details.engineeringChallenges],
    ["Security considerations", details.securityConsiderations],
    ["Lessons learned", details.lessonsLearned]
  ].filter(([, content]) => hasDetailContent(content));
  const relatedArticles = (details.relatedArticles || []).map((articleSlug) => articles.find((article) => article.slug === articleSlug)).filter(Boolean);
  const secondaryDetails = [
    ["Key features", details.features],
    ["Technologies and tools", details.technologies]
  ].filter(([, content]) => hasDetailContent(content));
  const hasCaseStudy = primaryDetails.length > 0 || secondaryDetails.length > 0;

  return (
    <article className="page-shell content-wrap project-detail-page">
      <Link className="text-link project-back-link" to="/project">← All projects</Link>
      <header className="page-intro">
        <span className="section-index">{details.category || "PROJECT"} / {hasCaseStudy ? "CASE STUDY" : "PROJECT"}</span>
        <h1>{project.title}</h1>
        <p>{details.shortDescription}</p>
        {externalLinks.length > 0 && (
          <div className="project-external-links">
            {externalLinks.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>)}
          </div>
        )}
      </header>
      {details.projectType && <p className="project-type">{details.projectType}{details.projectStatus ? ` / ${details.projectStatus}` : ""}</p>}
      {details.imageUrl && <img className="project-detail-hero" src={details.imageUrl} alt={`${project.title} project`} />}
      {details.architectureDiagram && <figure className="project-architecture-figure"><img className="project-detail-hero" src={details.architectureDiagram} alt={`${project.title} architecture diagram`} loading="lazy" decoding="async" /><figcaption>System architecture</figcaption></figure>}
      {hasCaseStudy && (
        <div className="project-detail-grid">
          {primaryDetails.length > 0 && <div>{primaryDetails.map(([title, content]) => <DetailSection key={title} title={title}>{content}</DetailSection>)}</div>}
          {secondaryDetails.length > 0 && <aside className="project-detail-aside">{secondaryDetails.map(([title, content]) => <DetailSection key={title} title={title}>{content}</DetailSection>)}</aside>}
        </div>
      )}
      {relatedArticles.length > 0 && <section className="writing-related project-related-articles"><h2>Related writing</h2><ul>{relatedArticles.map((article) => <li key={article.slug}><Link to={`/writing/${encodeURIComponent(article.slug)}`}>{article.title}</Link></li>)}</ul></section>}
      {(details.screenshots || []).length > 0 && (
        <section className="project-screenshots" aria-label="Project screenshots">
          {details.screenshots.map((src) => <img src={src} alt={`${project.title} screenshot`} loading="lazy" decoding="async" key={src} />)}
        </section>
      )}
    </article>
  );
}
