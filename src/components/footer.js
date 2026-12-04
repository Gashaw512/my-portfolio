import React from "react";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-inner">
      <Link to="/" className="footer-brand">GK<span>.</span></Link>
      <p>Software, security, and systems thinking.</p>
      <div className="footer-links">
        <a href="https://github.com/Gashaw512" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/gashaw-kidanu-b52238233/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="mailto:kidanugashaw@gmail.com">Email</a>
        <Link to="/admin">Admin Login</Link>
      </div>
      <small>© {new Date().getFullYear()} Gashaw Kidanu</small>
    </div>
  </footer>
);
export default Footer;
