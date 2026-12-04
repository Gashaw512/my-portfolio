import React from "react";
import { useState } from "react";
import { apiRequest } from "../../lib/api";

const links = [
  { number: "01", name: "GitHub", detail: "Projects and source code", href: "https://github.com/Gashaw512" },
  { number: "02", name: "LinkedIn", detail: "Professional profile", href: "https://www.linkedin.com/in/gashaw-kidanu-b52238233/" },
  { number: "03", name: "Email", detail: "Direct correspondence", href: "mailto:kidanugashaw@gmail.com" }
];

const ContactForm = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      await apiRequest("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          subject: formData.get("subject"),
          message: formData.get("message"),
          company: formData.get("company") || ""
        })
      });
      form.reset();
      setSuccess("Your message has been sent. Thank you for getting in touch.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contact-options" data-reveal>
      <div className="contact-social-links" aria-label="Contact links">
        {links.map((link) => (
          <a href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" key={link.number}>
            <span>{link.number}</span>
            <div><strong>{link.name}</strong><small>{link.detail}</small></div>
            <b aria-hidden="true">↗</b>
          </a>
        ))}
      </div>
      <form className="contact-form" onSubmit={submit}>
        <span className="section-index">SEND A MESSAGE</span>
        <label>
          <span>Name</span>
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          <span>Subject</span>
          <input name="subject" required minLength={2} maxLength={160} />
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" rows={5} required minLength={10} maxLength={5000} />
        </label>
        <div className="contact-trap" aria-hidden="true">
          <label htmlFor="contact-company">Leave this field empty</label>
          <input id="contact-company" name="company" tabIndex="-1" autoComplete="off" />
        </div>
        <button className="button-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"} <span aria-hidden="true">↗</span></button>
        {success && <p className="contact-success" role="status">{success}</p>}
        {error && <p className="contact-error" role="alert">{error}</p>}
      </form>
    </div>
  );
};
export default ContactForm;
