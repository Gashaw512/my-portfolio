import React from "react";
import { Link } from "react-router-dom";
import profile from "../../Assets/profile.jpg";

const HomeHead = () => {
  return (
    <section className="hero-section">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> BASED IN ADDIS ABABA, ETHIOPIA</p>
          <h1>
            I build for the<br />
            <span className="accent-word">real world.</span>
          </h1>
          <p className="hero-lede">
            I’m Gashaw, a software engineer and cybersecurity professional interested in the systems behind useful products: how they are built, how they behave, and how they can be made more dependable.
          </p>
          <div className="hero-actions">
            <Link to="/project" className="button-primary">Explore my work <span aria-hidden="true">↗</span></Link>
            <Link to="/about" className="button-quiet">A little about me <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-meta">
            <span>SOFTWARE ENGINEERING</span>
            <i />
            <span>CYBERSECURITY</span>
            <i />
            <span>SYSTEMS</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="portrait-frame">
            <img src={profile} alt="Portrait of Gashaw Kidanu" />
          </div>
          <div className="visual-index">01 / 04</div>
          <div className="visual-note">
            <span className="note-kicker">CURRENT INTEREST</span>
            <strong>Engineering with security in mind.</strong>
            <span className="note-line" />
          </div>
          <span className="visual-cross cross-one">+</span>
          <span className="visual-cross cross-two">+</span>
        </div>
      </div>
      <div className="hero-bottomline">
        <span>INDEPENDENT THINKING. PRACTICAL ENGINEERING.</span>
        <span>SCROLL TO EXPLORE <b>↓</b></span>
      </div>
    </section>
  );
};

export default HomeHead;
