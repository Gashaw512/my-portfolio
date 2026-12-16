import React from "react";
import { Link, useParams } from "react-router-dom";
import usePublicContent from "../hooks/usePublicContent";

function CaseStudyCard({ item, index }) {
  const data = item.payload || {};
  return (
    <article className={`portfolio-card security-case-study-card project-tile-${(index % 4) + 1}`} data-reveal>
      <span className="section-index">SECURITY NOTE / {String(index + 1).padStart(2, "0")}</span>
      <h2><Link to={`/security-case-studies/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h2>
      <p>{data.summary}</p>
      {data.platform && <p className="project-type">{data.platform}</p>}
      {(data.securityDomains || []).length > 0 && <div className="skill-tags">{data.securityDomains.slice(0, 4).map((domain) => <span key={domain}>{domain}</span>)}</div>}
      <Link className="text-link" to={`/security-case-studies/${encodeURIComponent(item.slug)}`}>Read case study <span aria-hidden="true">↗</span></Link>
    </article>
  );
}

function DetailBlock({ title, value, list = false }) {
  if (!value || (Array.isArray(value) && !value.length)) return null;
  return (
    <section className="project-detail-section">
      <h2>{title}</h2>
      {list ? <ul>{value.map((item) => <li key={item}>{item}</li>)}</ul> : <p>{value}</p>}
    </section>
  );
}

export default function SecurityCaseStudies() {
  const { slug } = useParams();
  const { items, loading, error } = usePublicContent("security_case_studies");
  const selected = slug ? items.find((item) => item.slug === slug) : null;

  if (slug) {
    if (loading && !selected) return <section className="page-shell content-wrap"><p role="status">Loading security case study…</p></section>;
    if (!selected) return <section className="page-shell content-wrap"><span className="section-index">SECURITY / NOT FOUND</span><h1>Case study<br /><em>unavailable.</em></h1><Link className="text-link" to="/security-case-studies">Back to case studies ↗</Link></section>;
    const data = selected.payload || {};
    const sections = [
      ["Context", data.context], ["Scope", data.scope], ["Architecture and trust boundaries", data.architecture],
      ["Methodology", data.methodology], ["My contribution", data.contribution], ["Outcomes", data.outcomes],
      ["Limitations and disclosure", data.limitations]
    ];
    return (
      <article className="page-shell content-wrap project-detail-page">
        <Link className="text-link project-back-link" to="/security-case-studies">← All security case studies</Link>
        <header className="page-intro">
          <span className="section-index">APPLICATION SECURITY / CASE STUDY</span>
          <h1>{selected.title}</h1>
          <p>{data.summary}</p>
          {data.platform && <p className="project-type">{data.platform}</p>}
        </header>
        {data.imageUrl && <img className="project-detail-hero" src={data.imageUrl} alt="" loading="lazy" decoding="async" />}
        <div className="project-detail-grid">
          <div>{sections.map(([title, value]) => <DetailBlock key={title} title={title} value={value} />)}</div>
          <aside className="project-detail-aside">
            <DetailBlock title="Security domains" value={data.securityDomains} list />
            <DetailBlock title="Controls assessed" value={data.controlsAssessed} list />
            <DetailBlock title="Deliverables" value={data.deliverables} list />
            {Array.isArray(data.references) && data.references.length > 0 && <section className="project-detail-section"><h2>Public references</h2><ul>{data.references.map((url) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">Supporting reference ↗</a></li>)}</ul></section>}
          </aside>
        </div>
      </article>
    );
  }

  return (
    <section className="page-shell content-wrap portfolio-section-page">
      <header className="page-intro" data-reveal>
        <span className="section-index">SECURITY / FIELD NOTES</span>
        <h1>Security, examined<br /><em>in context.</em></h1>
        <p>Selected case studies on application security, security controls, privacy-conscious systems, and practical engineering. Published material excludes confidential, customer, and internal organizational information.</p>
        <div className="project-index-note"><span>{items.length} CASE STUDIES</span><span>APPLICATION SECURITY / SYSTEMS / CONTROLS</span></div>
      </header>
      {loading && <p className="content-status" role="status">Refreshing published case studies…</p>}
      {error && <p className="content-status" role={items.length ? "status" : "alert"}>{items.length ? "Showing saved content; live content could not be refreshed." : "Published case studies are temporarily unavailable."}</p>}
      {items.length ? <div className="portfolio-card-grid">{items.map((item, index) => <CaseStudyCard key={item.id || item.slug} item={item} index={index} />)}</div> : !loading && !error ? <p className="content-empty">No published case studies are available yet. Drafts remain private until published from Content Studio.</p> : null}
    </section>
  );
}
