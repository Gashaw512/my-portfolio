import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import usePublicContent from "../hooks/usePublicContent";

function ContentStatus({ loading, error, hasFallback }) {
  if (loading) return <p className="content-status" role="status">Refreshing published work…</p>;
  if (error && hasFallback) return <p className="content-status" role="status">Showing the saved portfolio content; live content could not be refreshed.</p>;
  if (error) return <p className="content-status" role="alert">Published content is temporarily unavailable. Please try again later.</p>;
  return null;
}

const Projects = () => {
  const { items, loading, error } = usePublicContent("projects");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All work");

  const categories = useMemo(() => [
    "All work",
    ...Array.from(new Set(items.map((item) => item.payload.category).filter(Boolean))).sort()
  ], [items]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === "All work" || item.payload.category === category;
      const searchable = `${item.title} ${item.payload.shortDescription || ""} ${item.payload.category || ""} ${(item.payload.technologies || []).join(" ")}`.toLowerCase();
      return matchesCategory && (!search || searchable.includes(search));
    });
  }, [items, query, category]);

  return (
    <div className="page-shell content-wrap">
      <header className="page-intro" data-reveal>
        <span className="section-index">SELECTED WORK / PROJECT INDEX</span>
        <h1>Ideas made<br /><em>tangible.</em></h1>
        <p>A selection of software and security projects. Each reflects a question, a practical need, or a system I wanted to understand more deeply.</p>
        <div className="project-index-note"><span>{items.length} PROJECTS</span><span>SOFTWARE / SECURITY / SYSTEMS</span></div>
      </header>
      <ContentStatus loading={loading} error={error} hasFallback={items.length > 0} />
      <div className="project-filters" role="search">
        <label>
          <span className="visually-hidden">Search projects</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" />
        </label>
        <label>
          <span className="visually-hidden">Filter by category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>
      {filtered.length > 0 ? (
        <div className="project-grid">
          {filtered.map((project, index) => (
            <article className={`project-tile project-tile-${(index % 4) + 1}`} key={project.id || project.slug} data-reveal>
              {project.payload.imageUrl
                ? <img className="project-tile-image" src={project.payload.imageUrl} alt="" loading="lazy" decoding="async" />
                : <div className={`project-artwork project-artwork-${(index % 4) + 1}`} aria-hidden="true"><span>FIELD NOTE / {String(index + 1).padStart(2, "0")}</span><b>{project.title.slice(0, 1).toUpperCase()}</b><i /></div>}
              <div className="tile-top"><span>PROJECT {String(index + 1).padStart(2, "0")} <b>/</b> SELECTED WORK</span><span className="tile-mark" aria-hidden="true">↗</span></div>
              <span className="project-type">{project.payload.category}</span>
              <h2><Link to={`/project/${encodeURIComponent(project.slug)}`}>{project.title}</Link></h2>
              <p>{project.payload.shortDescription}</p>
              <div className="project-tile-foot">
                {(project.payload.technologies || []).length > 0 && <span className="project-detail">{project.payload.technologies.slice(0, 3).join(" / ")}</span>}
                <Link to={`/project/${encodeURIComponent(project.slug)}`} className="text-link">View details <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="content-empty">{items.length ? "No projects match your search. Try another term or category." : "No published projects are available yet."}</p>
      )}
    </div>
  );
};

export default Projects;
