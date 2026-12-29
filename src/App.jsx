import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import BackToTop from './components/BackToTop.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import Contact from './pages/Contact.jsx';
import ParticleField from './components/ParticleField.jsx';
import NotFound from './pages/NotFound.jsx';
import { useParticles } from './hooks/useParticles.js';

// Scrolls to the top on every route change, so navigating from a long page
// (e.g. a blog post) to another page doesn't preserve the old scroll offset.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [particlesEnabled, toggleParticles] = useParticles();

  return (
    <div className="app min-h-screen flex flex-col max-w-300 mx-auto">
      {particlesEnabled && <ParticleField />}
      <Nav particlesEnabled={particlesEnabled} toggleParticles={toggleParticles} />
      <ScrollToTop />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>

      <Footer />
      <BackToTop />
    </div>
  );
}
