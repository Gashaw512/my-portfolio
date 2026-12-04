import ContactHeader from "./ContactHeader";
import ContactForm from "./ContactForm";

const Contact = () => (
  <div className="contact-page">
    <section className="contact_section">
      <div className="contact_content content-wrap">
        <ContactHeader />
        <ContactForm />
      </div>
    </section>
  </div>
);
export default Contact;
