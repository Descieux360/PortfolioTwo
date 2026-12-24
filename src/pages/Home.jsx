import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Linkedin, Mail, ArrowDown } from 'lucide-react';
import Clock from '../components/Clock.jsx';
import Portrait from '../components/Portrait.jsx';
import Card from '../components/Card.jsx';
import { SITE } from '../data/site.js';
import { PROJECTS, FEATURED_SLUGS } from '../data/projects.js';
import { POSTS } from '../data/posts.js';

const featured = FEATURED_SLUGS
  .map((slug) => PROJECTS.find((p) => p.slug === slug))
  .filter(Boolean);

const NOW_FOCUS = [
  {
    tag: 'Current role',
    title: 'Intern, Technology & Product Engineering at Cognitivv',
    detail:
      'Building internal tools, scripts, and workflow automations, exploring API and Model Context Protocol (MCP) integrations, and supporting business systems remotely.',
    accentBar: 'border-l-pine',
    tagClass: 'chip',
    meta: 'Nov 2026 – Present · Remote',
  },
  {
    tag: '2027 goal',
    title: 'Preparing for Google Summer of Code 2027',
    detail:
      'Targeting GSoC 2027 by deepening my open-source workflow, reading real-world codebases, and contributing well-tested pull requests ahead of the application cycle.',
    accentBar: 'border-l-ochre',
    tagClass: 'chip chip-ochre',
    meta: 'Open source · GSoC 2027',
  },
  {
    tag: 'Co-founder',
    title: 'NURA — Parentalité Positive',
    detail:
      'Leading product and frontend development on a parenting PWA that pairs a Supabase pgvector RAG chatbot with micro-learning lessons, submitted to a UNICEF Cameroon challenge.',
    accentBar: 'border-l-lake',
    tagClass: 'chip chip-lake',
    meta: 'React · TypeScript · Supabase',
  },
  {
    tag: 'Engineering craft',
    title: 'Maintainability, accessibility & performance',
    detail:
      `${PROJECTS.length} shipped and in-progress applications across scheduling, internal tooling, and web UI — prioritizing clean architecture, test coverage, and fast load times.`,
    accentBar: 'border-l-clay',
    tagClass: 'chip chip-clay',
    meta: 'Frontend & systems',
  },
];

const PROJECT_ACCENTS = [
  { bar: 'bg-pine', chip: 'chip' },
  { bar: 'bg-lake', chip: 'chip chip-lake' },
  { bar: 'bg-ochre', chip: 'chip chip-ochre' },
];

export default function Home() {
  return (
    <>
      {/* Full-viewport (100vh with navbar) Editorial Hero */}
      <section className="hero-editorial">
        <div className="container hero-editorial-inner">
          <div className="hero-topbar rise [animation-delay:30ms]">
            <div className="hero-topbar-meta">
              <span className="text-ink font-medium">{SITE.role}</span>
              <span className="text-line-strong" aria-hidden="true">/</span>
              <span className="text-ochre font-medium">{SITE.currentlyAt}</span>
              <span className="hidden sm:inline text-line-strong" aria-hidden="true">/</span>
              <span className="hidden sm:inline chip chip-sage">Open to remote roles</span>
            </div>
          </div>

          <div className="hero-main-grid rise [animation-delay:110ms]">
            <div className="hero-centerpiece">
              <h1 className="hero-display">{SITE.name}</h1>
              <p className="hero-editorial-line">
                Interfaces, <em>internal tooling</em>, and workflow automations built for clarity and speed.
              </p>
              <p className="hero-sub-editorial">{SITE.tagline}</p>
              <div className="hero-actions">
                <Link to="/projects" className="btn btn-primary">Explore the work</Link>
                <Link to="/contact" className="btn btn-ghost">Get in touch</Link>
              </div>
            </div>

            {/* Dedicated full-size hero photo frame — set SITE.heroPhoto in src/data/site.js when ready */}
            <div className="hero-photo-slot" aria-label={SITE.heroPhoto ? `Portrait of ${SITE.name}` : 'Reserved hero portrait frame'}>
              {SITE.heroPhoto ? (
                <img
                  src={SITE.heroPhoto}
                  alt={`Portrait of ${SITE.name}`}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="hero-photo-placeholder">
                  <span className="hero-photo-initials" aria-hidden="true">{SITE.initials}</span>
                  <span className="hero-photo-caption">3.8480° N, 11.5021° E</span>
                </div>
              )}
            </div>
          </div>

          <div className="hero-bottombar rise [animation-delay:200ms]">
            <div className="hero-bottom-meta">
              <Clock />
              <div className="flex flex-wrap items-center gap-4">
                <a href={SITE.github} target="_blank" rel="noreferrer" className="hero-inline-link" aria-label="GitHub">
                  <Github size={14} /> GitHub
                </a>
                <a href={SITE.linkedin} target="_blank" rel="noreferrer" className="hero-inline-link" aria-label="LinkedIn">
                  <Linkedin size={14} /> LinkedIn
                </a>
                <a href={`mailto:${SITE.email}`} className="hero-inline-link" aria-label="Email">
                  <Mail size={14} /> Email
                </a>
              </div>
            </div>

            <a href="#now" className="hero-scroll-cue">
              <span>Now &amp; focus</span>
              <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Dedicated Now & Focus Section */}
      <section id="now" className="section-tight container">
        <div className="section-head flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="h2">Now &amp; focus</h2>
            <p className="lede">What I&rsquo;m working on at Cognitivv and what I&rsquo;m building toward next.</p>
          </div>
          <Link to="/about" className="nav-link inline-flex items-center gap-1 text-pine font-medium">
            Full experience <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="now-grid">
          {NOW_FOCUS.map((item) => (
            <Card key={item.title} className={`now-card ${item.accentBar}`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className={item.tagClass}>{item.tag}</span>
                <span className="font-mono text-[0.74rem] text-ink-dim">{item.meta}</span>
              </div>
              <h3 className="now-card-title">{item.title}</h3>
              <p className="now-card-detail">{item.detail}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Selected Work */}
      <section className="section-tight container">
        <div className="section-head flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="h2">Selected work</h2>
            <p className="lede">Booking systems, learning tools, and focused frontend builds.</p>
          </div>
          <Link to="/projects" className="nav-link inline-flex items-center gap-1 text-pine font-medium">
            See all {PROJECTS.length} projects <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="card-grid">
          {featured.map((p, idx) => {
            const accent = PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];
            return (
              <Card to={`/projects/${p.slug}`} hover key={p.slug} className="project-card">
                <span className={`project-card-bar ${accent.bar}`} aria-hidden="true" />
                <div className="project-card-period">{p.period}</div>
                <h3>{p.title}</h3>
                <p className="project-card-summary">{p.summary}</p>
                <div className="project-card-tags">
                  {p.tags.map((t) => <span className={accent.chip} key={t}>{t}</span>)}
                </div>
                <span className="project-card-cta">
                  View case study <ArrowUpRight size={14} />
                </span>
              </Card>
            );
          })}
        </div>
      </section>

      {/* About Teaser */}
      <section className="section-tight container">
        <div className="home-about-panel">
          <div className="flex flex-col items-center text-center">
            <Portrait />
            <div className="font-semibold text-ink">{SITE.name}</div>
            <div className="text-ochre text-sm font-medium mt-0.5">{SITE.currentlyAt}</div>
          </div>
          <div>
            <h2 className="h2 text-[clamp(1.65rem,3vw,2.15rem)] mb-4">A bit about me</h2>
            <p className="text-ink-soft leading-[1.72] max-w-[64ch] mb-6">
              {SITE.aboutIntro[0]}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/about" className="btn btn-ghost">More about me</Link>
              <Link to="/contact" className="btn btn-primary">Start a conversation</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Writing */}
      <section className="section-tight container">
        <div className="section-head flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="h2">Recent writing</h2>
            <p className="lede">Notes on frontend architecture, scheduling logic, and craft.</p>
          </div>
          <Link to="/blog" className="nav-link inline-flex items-center gap-1 text-pine font-medium">
            See all posts <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="post-list">
          {POSTS.slice(0, 2).map((post) => (
            <Link to={`/blog/${post.slug}`} key={post.slug} className="post-row">
              <div className="post-meta">
                <span>{post.date}</span>
                <span>{post.readTime} read</span>
                <span className="tag-accent">{post.tag}</span>
              </div>
              <h3>{post.title}</h3>
              <p className="post-excerpt">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
