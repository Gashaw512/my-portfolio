import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import "./style.css";
import NavBar from "./components/Navbar";
import Home from "./components/Home/Home";
import Project from "./components/Projects";
import About from "./components/About/About";
import Resume from "./components/Resume";
import Footer from "./components/footer";
import ScrollToTop from "./components/ScrollToTop";
import Contact from "./components/contact/Contact";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

function App() {
  return (
    <Router>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-app">
        <NavBar />
        <ScrollToTop />
        <main id="main-content" className="site-main" tabIndex="-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project" element={<Project />} />
            <Route path="/about" element={<About />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
export default App;
