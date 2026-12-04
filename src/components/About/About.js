import AboutCard from "./AboutCard";
import AboutHeader from "./AboutHeader";

const About = () => (
  <div className="about-page-shell">
    <div className="about-intro-band">
      <AboutHeader />
    </div>
    <AboutCard />
  </div>
);

export default About;
