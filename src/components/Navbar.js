import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";

const NavBar = () => {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState("");
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    setOpenGroup("");
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") { setOpen(false); setOpenGroup(""); }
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
          <div className={`nav-group ${openGroup === "about" ? "is-open" : ""}`}>
            <NavLink to="/about">About</NavLink>
            <button className="nav-disclosure" type="button" aria-label="Toggle About submenu" aria-expanded={openGroup === "about"} aria-controls="about-submenu" onClick={() => setOpenGroup((value) => value === "about" ? "" : "about")}>⌄</button>
            <div className="nav-submenu" id="about-submenu"><NavLink to="/about">Profile</NavLink><NavLink to="/skills">Skills</NavLink><NavLink to="/education">Education</NavLink><NavLink to="/certifications">Certifications</NavLink><NavLink to="/achievements">Achievements</NavLink></div>
          </div>
          <div className={`nav-group ${openGroup === "work" ? "is-open" : ""}`}>
            <NavLink to="/project">Work</NavLink>
            <button className="nav-disclosure" type="button" aria-label="Toggle Work submenu" aria-expanded={openGroup === "work"} aria-controls="work-submenu" onClick={() => setOpenGroup((value) => value === "work" ? "" : "work")}>⌄</button>
            <div className="nav-submenu" id="work-submenu"><NavLink to="/project">Projects</NavLink><NavLink to="/security-case-studies">Security case studies</NavLink></div>
          </div>
          <NavLink to="/writing">Writing</NavLink>
          <NavLink to="/experience">Experience</NavLink>
          <NavLink to="/resume">CV</NavLink>
          <NavLink to="/contact" className="nav-contact">Contact <span aria-hidden="true">↗</span></NavLink>
        </nav>
      </div>
    </header>
  );
};
export default NavBar;
