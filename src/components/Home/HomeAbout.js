import React from "react";
import { Link } from "react-router-dom";
import usePublicContent from "../../hooks/usePublicContent";

const HomeAbout = () => {
  const { items, error } = usePublicContent("projects");
  const { items: caseStudies } = usePublicContent("security_case_studies");
  const { items: writing } = usePublicContent("publications");
  const projects = items.filter((project) => project.featured).slice(0, 3);
  const featuredCaseStudies = caseStudies.filter((item) => item.featured).slice(0, 2);
  const recentArticles = [...writing].sort((a, b) => (b.payload?.publicationDate || b.published_at || "").localeCompare(a.payload?.publicationDate || a.published_at || "")).slice(0, 3);

  return (
  <>
    <section className="intro-section content-wrap" id="perspective" data-reveal>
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
      <div className="work-heading" data-reveal>
        <div>
          <span className="section-index">02 / SELECTED WORK</span>
          <h2>Built around<br /><em>real questions.</em></h2>
        </div>
        <Link to="/project" className="text-link">View all projects <span aria-hidden="true">↗</span></Link>
      </div>
      {error && <p className="content-status" role="status">Showing saved featured work; live content could not be refreshed.</p>}
      <div className="featured-projects">
        {projects.map((project, index) => (
          <Link className="featured-card" to={`/project/${encodeURIComponent(project.slug)}`} key={project.id || project.slug} data-reveal>
            {project.payload.imageUrl && <img className="featured-card-image" src={project.payload.imageUrl} alt="" loading="lazy" decoding="async" />}
            {!project.payload.imageUrl && (
              <div className={`featured-card-art featured-card-art-${index + 1}`} aria-hidden="true">
                <span>FIELD JOURNAL / {String(project.sortOrder || index + 1).padStart(2, "0")}</span>
                <i />
                <b>{project.title.slice(0, 1).toUpperCase()}</b>
              </div>
            )}
            <div className="featured-card-content">
              <div className="featured-card-top"><span>{String(project.sortOrder || 1).padStart(2, "0")} / FEATURED</span><span className="card-arrow" aria-hidden="true">↗</span></div>
              <span className="project-type">{project.payload.category}</span>
              <h3>{project.title}</h3>
              <p>{project.payload.shortDescription}</p>
              <div className="featured-card-foot">
                {(project.payload.technologies || []).length > 0 && <span>{project.payload.technologies.slice(0, 2).join(" / ")}</span>}
                <span>VIEW PROJECT ↗</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>

    <section className="work-section content-wrap security-feature-section">
      <div className="work-heading" data-reveal>
        <div><span className="section-index">03 / SECURITY CASE STUDIES</span><h2>Security in<br /><em>the real world.</em></h2></div>
        <Link to="/security-case-studies" className="text-link">View all case studies <span aria-hidden="true">↗</span></Link>
      </div>
      {featuredCaseStudies.length > 0 ? (
        <div className="portfolio-card-grid">
          {featuredCaseStudies.map((item, index) => (
            <article className="portfolio-card" key={item.id || item.slug} data-reveal>
              <span className="section-index">SECURITY NOTE / {String(index + 1).padStart(2, "0")}</span>
              <h3><Link to={`/security-case-studies/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h3>
              <p>{item.payload.summary}</p>
              <Link className="text-link" to={`/security-case-studies/${encodeURIComponent(item.slug)}`}>Read case study <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="intro-text">Security case studies will appear here when they are ready for public release.</p>
      )}
    </section>

    <section className="work-section content-wrap recent-writing-section">
      <div className="work-heading" data-reveal>
        <div><span className="section-index">04 / RECENT WRITING</span><h2>Notes from<br /><em>the work.</em></h2></div>
        <Link to="/writing" className="text-link">Explore all writing <span aria-hidden="true">↗</span></Link>
      </div>
      {recentArticles.length > 0 ? (
        <div className="writing-grid">
          {recentArticles.map((article) => (
            <article className="writing-card" key={article.id || article.slug} data-reveal>
              <div className="writing-card-copy">
                <span className="section-index">{(article.payload.contentType || "formal-publication").replace(/-/g, " ").toUpperCase()}</span>
                <h3><Link to={`/writing/${encodeURIComponent(article.slug)}`}>{article.title}</Link></h3>
                <p>{article.payload.summary}</p>
                <Link className="text-link" to={`/writing/${encodeURIComponent(article.slug)}`}>Read article <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="intro-text">Articles and technical notes will appear here when they are ready to publish.</p>}
    </section>

    <section className="beyond-section">
      <div className="content-wrap beyond-inner" data-reveal>
        <span className="section-index">05 / BEYOND THE CODE</span>
        <div>
          <h2>Technology should<br />make a difference <em>somewhere.</em></h2>
          <p>
            I am interested in how systems evolve, how engineering choices affect people and organizations, and how useful products grow from real operational needs. I also enjoy exploring emerging technologies and ideas that could help address challenges in Ethiopia's technology ecosystem.
          </p>
          <Link to="/contact" className="button-primary">Start a conversation <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
    <section className="portfolio-shortcuts content-wrap" aria-label="Explore portfolio sections" data-reveal>
      <span className="section-index">06 / FIELD NOTES</span>
      <div>
        <Link to="/experience">Experience <span aria-hidden="true">↗</span></Link>
        <Link to="/skills">Technical skills <span aria-hidden="true">↗</span></Link>
        <Link to="/education">Education <span aria-hidden="true">↗</span></Link>
        <Link to="/certifications">Certifications <span aria-hidden="true">↗</span></Link>
        <Link to="/publications">Publications <span aria-hidden="true">↗</span></Link>
        <Link to="/achievements">Achievements <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  </>
  );
};
export default HomeAbout;
