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
  <section className="hero-section" aria-labelledby="home-hero-title">
    <div className="hero-topline">
      <span>INDEPENDENT PRACTICE <b> / </b> INFORMATION SECURITY</span>
      <span>ADDIS ABABA <i /> ETHIOPIA <b>·</b> 09°01′ N / 38°45′ E</span>
    </div>
    <div className="hero-grid">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-line" /> CYBERSECURITY <b>+</b> INFORMATION SECURITY</p>
        <h1 id="home-hero-title">Gashaw<br /><em>Kidanu</em><span className="hero-period">.</span></h1>
        <p className="hero-role">Cybersecurity and Information Security Professional</p>
        <p className="hero-lede">Working across security operations, fraud technology, analytics, systems, and software — with a human perspective on how digital systems behave and earn trust.</p>
        <div className="hero-actions">
          <Link to="/project" className="button-primary">Explore selected work <span aria-hidden="true">↗</span></Link>
          <Link to="/resume" className="button-text">Download CV <span aria-hidden="true">↓</span></Link>
        </div>
        <div className="hero-social-links">
          <a href="https://github.com/Gashaw512" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/gashaw-kidanu-b52238233/" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <div className="hero-art" role="group" aria-label="Portrait and abstract study of connected systems">
        <div className="art-caption art-caption-top"><span>FIG. 01 / HUMAN CONTEXT</span><span>SYSTEMS / SIGNALS / TRUST</span></div>
        <div className="art-frame">
          <SystemDrawing />
          <div className="portrait-stamp">
            <img src={profile} alt="Portrait of Gashaw Kidanu" width="400" height="400" fetchpriority="high" />
            <span>GK <b>/</b> 01</span>
          </div>
          <span className="art-coordinate">HUMAN<br />PERSPECTIVE</span>
          <span className="art-annotation">THINK CLEARLY<br />BUILD CAREFULLY</span>
        </div>
        <div className="art-caption art-caption-bottom"><span>INFORMATION IS NEVER ABSTRACT</span><span>01 — 04</span></div>
      </div>
    </div>
    <div className="hero-bottomline">
      <span>THE HUMAN IS PART OF THE SYSTEM.</span>
      <a href="#perspective">CONTINUE INTO THE WORK <b aria-hidden="true">↓</b></a>
    </div>
  </section>
);
export default HomeHead;
