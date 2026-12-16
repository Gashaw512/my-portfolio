import React, { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import usePublicContent from "../../hooks/usePublicContent";
import MarkdownRenderer, { extractHeadings } from "./MarkdownRenderer";

function displayDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function ArticleCard({ item }) {
  const data = item.payload || {};
  const type = data.contentType || "formal-publication";
  const labels = { article: "TECHNICAL ARTICLE", research: "RESEARCH", "technical-note": "TECHNICAL NOTE", "formal-publication": "FORMAL PUBLICATION" };
  return (
    <article className="writing-card" data-reveal>
      {data.imageUrl && <Link to={`/writing/${encodeURIComponent(item.slug)}`} className="writing-card-image"><img src={data.imageUrl} alt="" loading="lazy" decoding="async" /></Link>}
      <div className="writing-card-copy">
        <span className="section-index">{labels[type] || "WRITING"}{data.category ? ` / ${data.category}` : ""}</span>
        <h2><Link to={`/writing/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h2>
        {data.subtitle && <h3>{data.subtitle}</h3>}
        <p>{data.summary}</p>
        <div className="writing-card-meta">{displayDate(data.publicationDate)}{(data.tags || []).length > 0 ? ` · ${data.tags.slice(0, 3).join(" / ")}` : ""}</div>
        <Link className="text-link" to={`/writing/${encodeURIComponent(item.slug)}`}>Read {type === "formal-publication" ? "publication" : "article"} <span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  );
}

function ArticleDetail({ item, items }) {
  const data = item.payload || {};
  useEffect(() => {
    const title = (data.seoTitle || `${item.title} | Gashaw Kidanu`).slice(0, 70);
    const description = (data.seoDescription || data.summary || "Technical writing and research by Gashaw Kidanu.").slice(0, 320);
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", `${window.location.origin}/writing/${encodeURIComponent(item.slug)}`);
  }, [item.slug, item.title, data.seoTitle, data.seoDescription, data.summary]);
  const headings = useMemo(() => extractHeadings(data.content || ""), [data.content]);
  const { items: projects } = usePublicContent("projects");
  const related = (data.relatedProjects || []).map((slug) => projects.find((candidate) => candidate.slug === slug)).filter(Boolean);
  const relatedArticles = (data.relatedArticles || []).map((slug) => items.find((candidate) => candidate.slug === slug)).filter((candidate) => candidate && candidate.slug !== item.slug);
  const type = data.contentType || "formal-publication";
  const labels = { article: "TECHNICAL ARTICLE", research: "RESEARCH", "technical-note": "TECHNICAL NOTE", "formal-publication": "FORMAL PUBLICATION" };
  return (
    <article className="page-shell content-wrap writing-detail-page">
      <Link className="text-link writing-back-link" to="/writing">← All writing</Link>
      <header className="writing-article-header">
        <span className="section-index">WRITING / {labels[type] || "PUBLICATION"}</span>
        <h1>{item.title}</h1>
        {data.subtitle && <p className="writing-subtitle">{data.subtitle}</p>}
        <p className="writing-standfirst">{data.summary}</p>
        <div className="writing-card-meta">{displayDate(data.publicationDate)}{data.category ? ` · ${data.category}` : ""}</div>
        {(data.tags || []).length > 0 && <div className="skill-tags">{data.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
      </header>
      {data.imageUrl && <figure className="writing-cover"><img src={data.imageUrl} alt="" /><figcaption>{item.title}</figcaption></figure>}
      <div className="writing-reading-layout">
        <aside className="writing-toc" aria-label="Article contents">
          <span className="section-index">ON THIS PAGE</span>
          {headings.length ? <nav><ol>{headings.map((heading) => <li className={`toc-level-${heading.level}`} key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ol></nav> : <p className="writing-toc-empty">No section headings.</p>}
        </aside>
        <div className="writing-article-body">
          {data.content ? <MarkdownRenderer content={data.content} /> : <p>This publication does not yet have a full article body. Please use the supporting references below.</p>}
          {Array.isArray(data.references) && data.references.length > 0 && <section className="writing-references"><h2>References</h2><ol>{data.references.map((url) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></li>)}</ol></section>}
          {Array.isArray(data.links) && data.links.length > 0 && <section className="writing-references"><h2>Further reading</h2><ul>{data.links.map((url) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></li>)}</ul></section>}
          {related.length > 0 && <section className="writing-related"><h2>Related work</h2><ul>{related.map((project) => <li key={project.slug}><Link to={`/project/${encodeURIComponent(project.slug)}`}>{project.title}</Link></li>)}</ul></section>}
          {relatedArticles.length > 0 && <section className="writing-related"><h2>Related articles</h2><ul>{relatedArticles.map((article) => <li key={article.slug}><Link to={`/writing/${encodeURIComponent(article.slug)}`}>{article.title}</Link></li>)}</ul></section>}
        </div>
      </div>
    </article>
  );
}

export default function Writing() {
  const { slug } = useParams();
  const { items, loading, error } = usePublicContent("publications");
  const selected = slug ? items.find((item) => item.slug === slug) : null;

  if (slug) {
    if (loading && !selected) return <section className="page-shell content-wrap"><p role="status">Loading article…</p></section>;
    if (!selected) return <section className="page-shell content-wrap"><span className="section-index">WRITING / NOT FOUND</span><h1>Article<br /><em>unavailable.</em></h1><Link className="text-link" to="/writing">Back to writing ↗</Link></section>;
    return <ArticleDetail item={selected} items={items} />;
  }

  const sortedItems = [...items].sort((a, b) => {
    const aDate = a.payload?.publicationDate || a.published_at || "";
    const bDate = b.payload?.publicationDate || b.published_at || "";
    return bDate.localeCompare(aDate);
  });

  return (
    <section className="page-shell content-wrap writing-index-page">
      <header className="page-intro" data-reveal>
        <span className="section-index">WRITING / RESEARCH / FIELD NOTES</span>
        <h1>Ideas, examined<br /><em>and explained.</em></h1>
        <p>Technical articles, research, practical notes and formal publications on application security, cybersecurity, software engineering and dependable systems.</p>
        <div className="project-index-note"><span>{items.length} ENTRIES</span><span>ARTICLES / RESEARCH / NOTES</span></div>
      </header>
      {loading && <p className="content-status" role="status">Refreshing published writing…</p>}
      {error && <p className="content-status" role={items.length ? "status" : "alert"}>{items.length ? "Showing saved content; live content could not be refreshed." : "Published writing is temporarily unavailable."}</p>}
      {sortedItems.length ? <div className="writing-grid">{sortedItems.map((item) => <ArticleCard item={item} key={item.id || item.slug} />)}</div> : !loading && !error ? <p className="content-empty">No published writing is available yet.</p> : null}
    </section>
  );
}
