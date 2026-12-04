import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";

const NavBar = () => {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link to="/" className="brand-mark" onClick={closeMenu} aria-label="Gashaw Kidanu home">
          <span className="brand-symbol">GK</span>
          <span className="brand-name">Gashaw Kidanu</span>
        </Link>

        <button
          className={`menu-toggle ${open ? "is-open" : ""}`}
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>

        <nav className={`nav-links ${open ? "is-open" : ""}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/project" onClick={closeMenu}>Projects</NavLink>
          <NavLink to="/resume" onClick={closeMenu}>Resume</NavLink>
          <NavLink to="/contact" className="nav-contact" onClick={closeMenu}>Get in touch <span aria-hidden="true">↗</span></NavLink>
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
