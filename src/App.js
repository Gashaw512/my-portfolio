import React, { lazy, Suspense, useEffect } from "react";
import "./App.css";
import "./style.css";
import "./public-enhancements.css";
import NavBar from "./components/Navbar";
import Home from "./components/Home/Home";
import Footer from "./components/footer";
import ScrollToTop from "./components/ScrollToTop";
import { BrowserRouter as Router, Link, Route, Routes, useLocation } from "react-router-dom";

const Project = lazy(() => import("./components/Projects"));
const ProjectDetail = lazy(() => import("./components/ProjectDetail"));
const About = lazy(() => import("./components/About/About"));
const Resume = lazy(() => import("./components/Resume"));
const Contact = lazy(() => import("./components/contact/Contact"));
const PortfolioSection = lazy(() => import("./components/PortfolioSection"));
const AdminApp = lazy(() => import("./components/admin/AdminApp"));

const pageMetadata = {
  "/": ["Gashaw Kidanu | Cybersecurity & Information Security", "Cybersecurity and Information Security Professional working across security operations, fraud technology, analytics, systems, and software."],
  "/about": ["About | Gashaw Kidanu", "Learn about Gashaw Kidanu's approach to cybersecurity, software, information security, and dependable systems."],
  "/project": ["Projects | Gashaw Kidanu", "Selected cybersecurity, software, privacy, and systems projects by Gashaw Kidanu."],
  "/experience": ["Professional Experience | Gashaw Kidanu", "Professional experience across security operations, fraud technology, analytics, systems, and software."],
  "/skills": ["Technical Skills | Gashaw Kidanu", "Technical skills and tools across cybersecurity, software development, analytics, and systems."],
  "/education": ["Education | Gashaw Kidanu", "Education and professional learning."],
  "/certifications": ["Certifications | Gashaw Kidanu", "Published certifications and training with verification details."],
  "/publications": ["Publications and Research | Gashaw Kidanu", "Technical articles, cybersecurity research, and professional insights."],
  "/achievements": ["Achievements | Gashaw Kidanu", "Professional activities, awards, speaking, community, and open-source contributions."],
  "/resume": ["CV | Gashaw Kidanu", "View and download the latest published curriculum vitae of Gashaw Kidanu."],
  "/contact": ["Contact | Gashaw Kidanu", "Contact Gashaw Kidanu about cybersecurity, information security, software, and professional opportunities."]
};

function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isProjectDetail = pathname.startsWith("/project/");
    const [title, description] = pageMetadata[pathname] || (isProjectDetail
      ? ["Project details | Gashaw Kidanu", "Project details and technical case studies by Gashaw Kidanu."]
      : ["Page not found | Gashaw Kidanu", "The requested portfolio page could not be found."]);
    document.title = title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute("content", description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", `${window.location.origin}${pathname}`);
  }, [pathname]);

  return null;
}

function NotFound() {
  return (
    <section className="page-shell content-wrap">
      <header className="page-intro">
        <span className="section-index">ERROR / 404</span>
        <h1>Page not<br /><em>found.</em></h1>
        <p>This address does not match a page in the portfolio.</p>
        <Link className="button-primary" to="/">Return to the portfolio home <span aria-hidden="true">↗</span></Link>
      </header>
    </section>
  );
}

function PublicSite() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-app">
        <NavBar />
        <ScrollToTop />
        <main id="main-content" className="site-main" tabIndex="-1">
          <PageMetadata />
          <Suspense fallback={<p className="route-loading" role="status">Loading page…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/project" element={<Project />} />
              <Route path="/project/:slug" element={<ProjectDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/experience" element={<PortfolioSection kind="experience" />} />
              <Route path="/skills" element={<PortfolioSection kind="skills" />} />
              <Route path="/education" element={<PortfolioSection kind="education" />} />
              <Route path="/certifications" element={<PortfolioSection kind="certifications" />} />
              <Route path="/publications" element={<PortfolioSection kind="publications" />} />
              <Route path="/achievements" element={<PortfolioSection kind="achievements" />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<main className="admin-shell"><p role="status">Loading workspace…</p></main>}><AdminApp /></Suspense>} />
        <Route path="*" element={<PublicSite />} />
      </Routes>
    </Router>
  );
}
export default App;
