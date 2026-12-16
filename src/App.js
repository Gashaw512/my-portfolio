import React, { lazy, Suspense, useEffect } from "react";
import "./App.css";
import "./style.css";
import "./public-enhancements.css";
import NavBar from "./components/Navbar";
import Home from "./components/Home/Home";
import Footer from "./components/footer";
import ScrollToTop from "./components/ScrollToTop";
import PortfolioPreloader from "./components/PortfolioPreloader";
import ScrollReveal from "./components/ScrollReveal";
import VisitorAnalytics from "./components/VisitorAnalytics";
import { BrowserRouter as Router, Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";

const Project = lazy(() => import("./components/Projects"));
const ProjectDetail = lazy(() => import("./components/ProjectDetail"));
const SecurityCaseStudies = lazy(() => import("./components/SecurityCaseStudies"));
const Writing = lazy(() => import("./components/writing/Writing"));
const About = lazy(() => import("./components/About/About"));
const Resume = lazy(() => import("./components/Resume"));
const Contact = lazy(() => import("./components/contact/Contact"));
const PortfolioSection = lazy(() => import("./components/PortfolioSection"));
const AdminApp = lazy(() => import("./components/admin/AdminApp"));

const pageMetadata = {
  "/": ["Gashaw Kidanu | Application Security & Software Engineering", "Cybersecurity and Information Security Professional working across security operations, fraud technology, analytics, systems, and software."],
  "/about": ["About | Gashaw Kidanu", "Learn about Gashaw Kidanu's approach to cybersecurity, software, information security, and dependable systems."],
  "/project": ["Projects | Gashaw Kidanu", "Selected cybersecurity, software, privacy, and systems projects by Gashaw Kidanu."],
  "/security-case-studies": ["Security Case Studies | Gashaw Kidanu", "Selected application security and cybersecurity case studies by Gashaw Kidanu."],
  "/experience": ["Professional Experience | Gashaw Kidanu", "Professional experience across security operations, fraud technology, analytics, systems, and software."],
  "/skills": ["Technical Skills | Gashaw Kidanu", "Technical skills and tools across cybersecurity, software development, analytics, and systems."],
  "/education": ["Education | Gashaw Kidanu", "Education and professional learning."],
  "/certifications": ["Certifications | Gashaw Kidanu", "Published certifications and training with verification details."],
  "/publications": ["Publications and Research | Gashaw Kidanu", "Technical articles, cybersecurity research, and professional insights."],
  "/writing": ["Writing | Gashaw Kidanu", "Technical writing, cybersecurity research, and professional insights."],
  "/achievements": ["Achievements | Gashaw Kidanu", "Professional activities, awards, speaking, community, and open-source contributions."],
  "/resume": ["CV | Gashaw Kidanu", "View and download the latest published curriculum vitae of Gashaw Kidanu."],
  "/contact": ["Contact | Gashaw Kidanu", "Contact Gashaw Kidanu about cybersecurity, information security, software, and professional opportunities."]
};

function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isProjectDetail = pathname.startsWith("/project/");
    const isSecurityCaseStudy = pathname.startsWith("/security-case-studies/");
    const isWritingDetail = pathname.startsWith("/writing/") || pathname.startsWith("/publications/");
    const [title, description] = pageMetadata[pathname] || (isProjectDetail
      ? ["Project details | Gashaw Kidanu", "Project details and technical case studies by Gashaw Kidanu."]
      : isSecurityCaseStudy
        ? ["Security case study | Gashaw Kidanu", "Application security case study and technical context by Gashaw Kidanu."]
        : isWritingDetail
          ? ["Article | Gashaw Kidanu", "Technical writing and research by Gashaw Kidanu."]
          : ["Page not found | Gashaw Kidanu", "The requested portfolio page could not be found."]);
    document.title = title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute("content", description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
    const canonical = document.querySelector('link[rel="canonical"]');
    const canonicalPath = pathname === "/publications" ? "/writing" : pathname.startsWith("/publications/") ? pathname.replace("/publications/", "/writing/") : pathname;
    if (canonical) canonical.setAttribute("href", `${window.location.origin}${canonicalPath}`);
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

function AuthLinkRedirect() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const hashParams = new URLSearchParams(hash.replace(/^#/, ""));
    const queryParams = new URLSearchParams(search);
    const errorCode = hashParams.get("error_code") || queryParams.get("error_code") || "";
    const errorName = hashParams.get("error") || queryParams.get("error") || "";
    const errorDescription = hashParams.get("error_description") || queryParams.get("error_description") || "";
    const isExpired = errorCode === "otp_expired" || /(?:otp|link).{0,30}expired|expired.{0,30}(?:otp|link)/i.test(errorDescription);

    if (errorCode || errorName === "access_denied") {
      navigate(`/admin?auth_error=${isExpired ? "expired" : "invalid"}`, { replace: true });
      return;
    }

    const callbackType = (hashParams.get("type") || queryParams.get("type") || "").toLowerCase();
    const hasCallback = queryParams.has("code") || hashParams.has("access_token");
    if (!hasCallback) return;

    let active = true;
    async function completeCallback() {
      try {
        const { supabase } = await import("./lib/supabase");
        if (!active) return;
        if (!supabase) {
          navigate("/admin?auth_error=callback", { replace: true });
          return;
        }

        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error || !data || !data.session) {
          navigate("/admin?auth_error=invalid", { replace: true });
          return;
        }

        const needsPassword = callbackType === "invite"
          || callbackType === "recovery"
          || queryParams.get("recovery") === "1";
        navigate(needsPassword ? "/admin?recovery=1" : "/admin", { replace: true });
      } catch {
        if (active) navigate("/admin?auth_error=callback", { replace: true });
      }
    }

    completeCallback();
    return () => { active = false; };
  }, [pathname, search, hash, navigate]);

  return null;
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
              <Route path="/security-case-studies" element={<SecurityCaseStudies />} />
              <Route path="/security-case-studies/:slug" element={<SecurityCaseStudies />} />
              <Route path="/about" element={<About />} />
              <Route path="/experience" element={<PortfolioSection kind="experience" />} />
              <Route path="/skills" element={<PortfolioSection kind="skills" />} />
              <Route path="/education" element={<PortfolioSection kind="education" />} />
              <Route path="/certifications" element={<PortfolioSection kind="certifications" />} />
              <Route path="/publications" element={<Writing />} />
              <Route path="/publications/:slug" element={<Writing />} />
              <Route path="/writing" element={<Writing />} />
              <Route path="/writing/:slug" element={<Writing />} />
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
    <>
      <PortfolioPreloader />
      <ScrollReveal />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <VisitorAnalytics />
        <AuthLinkRedirect />
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={<main className="admin-shell"><p role="status">Loading workspace…</p></main>}><AdminApp /></Suspense>} />
          <Route path="*" element={<PublicSite />} />
        </Routes>
      </Router>
    </>
  );
}
export default App;
