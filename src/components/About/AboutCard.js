import React from "react";
import usePublicContent from "../../hooks/usePublicContent";

const AboutCard = () => {
  const { items: groups, error } = usePublicContent("skills");

  return (
    <section className="skills-section content-wrap">
      <div className="section-heading">
        <span className="section-index">TOOLS / PRACTICE</span>
        <h2>Tools are useful.<br /><em>Understanding matters.</em></h2>
        <p className="skills-intro">A selection of technologies I use or explore across development, security, and systems work. The right tool depends on the problem.</p>
      </div>
      <div className="skills-grid">
        {groups.map((group, index) => (
          <div className="skill-group" key={group.id || group.slug} data-reveal>
            <span className="skill-number">{String(index + 1).padStart(2, "0")}</span>
            <h3>{group.payload.category || group.title}</h3>
            <p>{group.payload.description}</p>
            <div className="skill-tags">{(group.payload.skills || []).map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        ))}
        {!groups.length && <p className="content-empty">Technical skills will appear here when published.</p>}
        {error && <p className="content-status" role="status">Showing saved skill categories; live content could not be refreshed.</p>}
      </div>
    </section>
  );
};
export default AboutCard;
