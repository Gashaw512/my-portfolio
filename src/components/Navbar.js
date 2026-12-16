import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";

const NavBar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link to="/" className="brand-mark" aria-label="Gashaw Kidanu home">
          <span className="brand-symbol">GK<span>.</span></span>
          <span className="brand-name">Gashaw Kidanu</span>
        </Link>
        <button
          className={`menu-toggle ${open ? "is-open" : ""}`}
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span /><span />
        </button>
        <nav id="primary-navigation" className={`nav-links ${open ? "is-open" : ""}`} aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <div className="nav-group"><NavLink to="/about">About</NavLink><div className="nav-submenu"><NavLink to="/about">Profile</NavLink><NavLink to="/skills">Skills</NavLink><NavLink to="/education">Education</NavLink><NavLink to="/certifications">Certifications</NavLink><NavLink to="/achievements">Achievements</NavLink></div></div>
          <div className="nav-group"><NavLink to="/project">Work</NavLink><div className="nav-submenu"><NavLink to="/project">Projects</NavLink><NavLink to="/security-case-studies">Security case studies</NavLink></div></div>
          <NavLink to="/publications">Writing</NavLink>
          <NavLink to="/experience">Experience</NavLink>
          <NavLink to="/resume">CV</NavLink>
          <NavLink to="/contact" className="nav-contact">Contact <span aria-hidden="true">↗</span></NavLink>
        </nav>
      </div>
    </header>
  );
};
export default NavBar;
