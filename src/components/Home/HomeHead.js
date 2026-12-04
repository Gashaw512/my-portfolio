import React from "react";
import { Link } from "react-router-dom";
import profile from "../../Assets/profile.webp";

const SystemDrawing = () => (
  <svg className="system-drawing" viewBox="0 0 520 430" role="img" aria-labelledby="drawing-title drawing-desc">
    <title id="drawing-title">A study of connected systems</title>
    <desc id="drawing-desc">An abstract diagram of connected nodes, routes, and layers representing software and security.</desc>
    <defs>
      <pattern id="drawing-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="520" height="430" fill="url(#drawing-grid)" />
    <path d="M64 112 H190 L260 182 H390 V290 H460" fill="none" stroke="currentColor" strokeOpacity=".62" strokeWidth="1.4" />
    <path d="M64 310 H150 L218 242 H330 L390 182" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.2" strokeDasharray="5 7" />
    <path d="M190 112 V48 H330 V104" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.2" />
    <path d="M260 182 V352 H150" fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.2" />
    <circle cx="64" cy="112" r="5" fill="currentColor" />
    <circle cx="190" cy="112" r="7" fill="#d66a4c" />
    <circle cx="260" cy="182" r="5" fill="currentColor" />
    <circle cx="390" cy="182" r="8" fill="#d66a4c" />
    <circle cx="460" cy="290" r="5" fill="currentColor" />
    <circle cx="150" cy="310" r="5" fill="currentColor" />
    <circle cx="330" cy="242" r="5" fill="currentColor" />
    <circle cx="330" cy="104" r="4" fill="currentColor" />
    <rect x="222" y="145" width="76" height="74" fill="#f0ece3" stroke="#17242a" strokeWidth="1" />
    <path d="M239 168 H281 M239 181 H270 M239 194 H276" stroke="#17242a" strokeWidth="2" strokeLinecap="round" />
    <text x="64" y="91" className="drawing-label">INPUT</text>
    <text x="390" y="159" className="drawing-label">CONTROL</text>
    <text x="460" y="316" textAnchor="end" className="drawing-label">OUTPUT</text>
    <text x="150" y="340" className="drawing-label">SIGNAL</text>
    <text x="260" y="402" textAnchor="middle" className="drawing-caption">A SYSTEM IS MORE THAN ITS PARTS</text>
  </svg>
);

const HomeHead = () => (
  <section className="hero-section">
    <div className="hero-topline">
      <span>INDEPENDENT ENGINEERING PRACTICE</span>
      <span>ADDIS ABABA <i /> ETHIOPIA</span>
    </div>
    <div className="hero-grid">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-line" /> CYBERSECURITY / INFORMATION SECURITY</p>
        <h1>Gashaw<br /><em>Kidanu</em><span className="hero-period">.</span></h1>
        <p className="hero-role">Cybersecurity and Information Security Professional working across security operations, fraud technology, analytics, systems, and software.</p>
        <p className="hero-lede">
          I connect security operations and practical engineering to understand how digital systems behave, respond to risk, and serve the people who depend on them.
        </p>
        <div className="hero-actions">
          <Link to="/project" className="button-primary">Explore selected work <span aria-hidden="true">↗</span></Link>
          <Link to="/resume" className="button-text">Download CV <span aria-hidden="true">↓</span></Link>
          <Link to="/contact" className="button-text">Get in touch <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-social-links">
          <a href="https://github.com/Gashaw512" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/gashaw-kidanu-b52238233/" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <div className="hero-art" aria-label="Abstract systems illustration and portrait">
        <div className="art-caption art-caption-top"><span>FIG. 01</span><span>BUILD / TEST / REFINE</span></div>
        <div className="art-frame">
          <SystemDrawing />
          <div className="portrait-stamp">
            <img src={profile} alt="Portrait of Gashaw Kidanu" width="650" height="921" />
            <span>GK / 01</span>
          </div>
          <span className="art-coordinate">09°01' N<br />38°45' E</span>
        </div>
        <div className="art-caption art-caption-bottom"><span>SOFTWARE AS A HUMAN SYSTEM</span><span>EST. IN CURIOSITY</span></div>
      </div>
    </div>
    <div className="hero-bottomline">
      <span>THOUGHTFUL ENGINEERING. PRACTICAL OUTCOMES.</span>
      <a href="#perspective">SCROLL TO EXPLORE <b aria-hidden="true">↓</b></a>
    </div>
  </section>
);
export default HomeHead;
