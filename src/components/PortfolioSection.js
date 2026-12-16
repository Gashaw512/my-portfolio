import React from "react";
import { Link } from "react-router-dom";
import usePublicContent from "../hooks/usePublicContent";

const pageDetails = {
  experience: {
    index: "CAREER / EXPERIENCE",
    heading: <>Work shaped by<br /><em>real operations.</em></>,
    description: "Professional roles and responsibilities across security operations, fraud technology, analytics, systems, and software."
  },
  education: {
    index: "BACKGROUND / EDUCATION",
    heading: <>Learning, applied<br /><em>with purpose.</em></>,
    description: "Education and professional learning that support my work across technology and information security."
  },
  skills: {
    index: "TOOLS / PRACTICE",
    heading: <>Technical skills<br /><em>and practice.</em></>,
    description: "Technologies and methods I use or explore across security, software development, analytics, and systems."
  },
  certifications: {
    index: "CREDENTIALS / TRAINING",
    heading: <>Certifications<br /><em>and learning.</em></>,
    description: "Professional certifications and training, with verification links where available."
  },
  publications: {
    index: "WRITING / RESEARCH",
    heading: <>Ideas, shared<br /><em>with context.</em></>,
    description: "Technical articles, cybersecurity research, project case studies, and professional insights."
  },
  achievements: {
    index: "ACTIVITIES / CONTRIBUTIONS",
    heading: <>Work beyond<br /><em>the day-to-day.</em></>,
    description: "Published awards, conferences, speaking, community, and open-source contributions."
  }
};

function EntryLinks({ links }) {
  const safeLinks = (Array.isArray(links) ? links : []).filter((link) => typeof link === "string" && /^https?:\/\//i.test(link));
  if (!safeLinks.length) return null;
  return <div className="portfolio-entry-links">{safeLinks.map((url) => <a href={url} target="_blank" rel="noopener noreferrer" key={url}>Supporting link <span aria-hidden="true">↗</span></a>)}</div>;
}

function EntryContent({ kind, entry, index }) {
  const payload = entry.payload || {};
  if (kind === "skills") {
    return (
      <article className="portfolio-card skill-group" data-reveal>
        <span className="skill-number">{String(index + 1).padStart(2, "0")}</span>
        <h2>{entry.title}</h2>
        {payload.description && <p>{payload.description}</p>}
        <div className="skill-tags">{(payload.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div>
      </article>
    );
  }
  if (kind === "experience") {
    const dates = [payload.startDate, payload.present ? "Present" : payload.endDate].filter(Boolean).join(" — ");
    return (
      <article className="experience-entry" data-reveal>
        <div className="experience-entry-meta">
          <span className="experience-index">{payload.employmentType || "PROFESSIONAL EXPERIENCE"}</span>
          {payload.location && <span className="experience-location">{payload.location}</span>}
          {dates && <p className="experience-dates">{dates}</p>}
        </div>
        <div className="experience-entry-main">
          <header className="experience-entry-heading">
            <h2>{payload.position || entry.title}</h2>
            <h3>{payload.organization}</h3>
          </header>
          <ul className="experience-points">
            {[...(payload.responsibilities || []), ...(payload.achievements || [])].map((point, index) => <li key={`${entry.id}-${index}`}>{point}</li>)}
          </ul>
          {(payload.technologies || []).length > 0 && <div className="skill-tags">{payload.technologies.map((tool) => <span key={tool}>{tool}</span>)}</div>}
          <EntryLinks links={payload.links} />
        </div>
      </article>
    );
  }
  if (kind === "education") {
    return (
      <article className="portfolio-card" data-reveal>
        <span className="section-index">{payload.fieldOfStudy || "EDUCATION"}</span>
        <h2>{payload.qualification || entry.title}</h2>
        <h3>{payload.institution}</h3>
        <p>{[payload.startDate, payload.completionDate].filter(Boolean).join(" — ")}</p>
        {payload.details && <p>{payload.details}</p>}
        {(payload.achievements || []).length > 0 && <ul>{payload.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>}
      </article>
    );
  }
  if (kind === "certifications") {
    return (
      <article className="portfolio-card" data-reveal>
        <span className="section-index">{payload.issuer || "CERTIFICATION"}{payload.issueDate ? ` / ${payload.issueDate}` : ""}</span>
        <h2>{entry.title}</h2>
        {payload.description && <p>{payload.description}</p>}
        {payload.credentialId && <p className="credential-id">Credential ID: {payload.credentialId}</p>}
        {payload.expirationDate && <p>Expires {payload.expirationDate}</p>}
        {payload.verificationUrl && <a className="text-link" href={payload.verificationUrl} target="_blank" rel="noopener noreferrer">Verify credential <span aria-hidden="true">↗</span></a>}
        {payload.certificateUrl && <a className="text-link" href={payload.certificateUrl} target="_blank" rel="noopener noreferrer">View certificate <span aria-hidden="true">↗</span></a>}
      </article>
    );
  }
  if (kind === "publications") {
    return (
      <article className="portfolio-card publication-card" data-reveal>
        {payload.imageUrl && <img src={payload.imageUrl} alt="" loading="lazy" decoding="async" />}
        <span className="section-index">{payload.category || "PUBLICATION"}{payload.publicationDate ? ` / ${payload.publicationDate}` : ""}</span>
        <h2><Link to={`/writing/${encodeURIComponent(entry.slug)}`}>{entry.title}</Link></h2>
        {payload.subtitle && <h3>{payload.subtitle}</h3>}
        <p>{payload.summary}</p>
        <Link className="text-link" to={`/writing/${encodeURIComponent(entry.slug)}`}>Read article <span aria-hidden="true">↗</span></Link>
        {(payload.tags || []).length > 0 && <div className="skill-tags">{payload.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
        <EntryLinks links={payload.links} />
      </article>
    );
  }
  return (
      <article className="portfolio-card publication-card" data-reveal>
        {payload.imageUrl && <img src={payload.imageUrl} alt="" loading="lazy" decoding="async" />}
        <span className="section-index">{payload.category || "PUBLICATION"}{payload.publicationDate ? ` / ${payload.publicationDate}` : ""}</span>
        <h2>{entry.title}</h2>
        <p>{payload.summary}</p>
        {payload.content && <details><summary>Read article</summary><div className="publication-content">{payload.content.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div></details>}
        {(payload.tags || []).length > 0 && <div className="skill-tags">{payload.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
        <EntryLinks links={payload.links} />
      </article>
    );
  }
  return (
    <article className="portfolio-card" data-reveal>
      <span className="section-index">{payload.category || "PROFESSIONAL ACTIVITY"}{payload.date ? ` / ${payload.date}` : ""}</span>
      <h2>{entry.title}</h2>
      {payload.organization && <h3>{payload.organization}</h3>}
      <p>{payload.description}</p>
      {payload.url && <a className="text-link" href={payload.url} target="_blank" rel="noopener noreferrer">Learn more <span aria-hidden="true">↗</span></a>}
    </article>
  );
}

export default function PortfolioSection({ kind }) {
  const { items, loading, error } = usePublicContent(kind);
  const page = pageDetails[kind];
  const listClass = kind === "experience" ? "experience-timeline" : kind === "skills" ? "skills-grid" : "portfolio-card-grid";

  return (
    <section className={`page-shell content-wrap portfolio-section-page portfolio-section-${kind}`}>
      <header className="page-intro" data-reveal>
        <span className="section-index">{page.index}</span>
        <h1>{page.heading}</h1>
        <p>{page.description}</p>
      </header>
      {loading && <p className="content-status" role="status">Refreshing published content…</p>}
      {error && <p className="content-status" role={items.length ? "status" : "alert"}>{items.length ? "Showing saved content; live content could not be refreshed." : "Published content is temporarily unavailable. Please try again later."}</p>}
      {items.length > 0 ? (
        <div className={listClass}>
          {items.map((entry, index) => <EntryContent key={entry.id || entry.slug} kind={kind} entry={entry} index={index} />)}
        </div>
      ) : !loading && !error ? <p className="content-empty">No published entries are available yet.</p> : null}
      <div className="portfolio-section-back"><Link to="/">Return to the portfolio home <span aria-hidden="true">↗</span></Link></div>
    </section>
  );
}
