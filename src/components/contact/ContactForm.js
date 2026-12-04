import React from "react";

const links = [
  { number: "01", name: "GitHub", detail: "Projects and source code", href: "https://github.com/Gashaw512" },
  { number: "02", name: "LinkedIn", detail: "Professional profile", href: "https://www.linkedin.com/in/gashaw-kidanu-b52238233/" },
  { number: "03", name: "Email", detail: "Direct correspondence", href: "mailto:kidanugashaw@gmail.com" }
];

const ContactForm = () => (
  <div className="contact-options" aria-label="Contact links">
    {links.map((link) => (
      <a href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" key={link.number}>
        <span>{link.number}</span>
        <div><strong>{link.name}</strong><small>{link.detail}</small></div>
        <b aria-hidden="true">↗</b>
      </a>
    ))}
  </div>
);
export default ContactForm;
