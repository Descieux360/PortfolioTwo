import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import Card from '../components/Card.jsx';
import { PROJECTS } from '../data/projects.js';

const MAJOR_ACCENTS = [
  { bar: 'bg-pine', chip: 'chip' },
  { bar: 'bg-lake', chip: 'chip chip-lake' },
  { bar: 'bg-ochre', chip: 'chip chip-ochre' },
  { bar: 'bg-sage', chip: 'chip chip-sage' },
  { bar: 'bg-clay', chip: 'chip chip-clay' },
];

const MINOR_ACCENTS = [
  { bar: 'bg-ochre', chip: 'chip chip-ochre' },
  { bar: 'bg-sage', chip: 'chip chip-sage' },
  { bar: 'bg-clay', chip: 'chip chip-clay' },
  { bar: 'bg-lake', chip: 'chip chip-lake' },
];

const majorProjects = PROJECTS.filter((p) => p.tier === 'major');
const minorProjects = PROJECTS.filter((p) => p.tier !== 'major');

function ProjectCard({ project, accent }) {
  return (
    <Card to={`/projects/${project.slug}`} hover className="project-card">
      <span className={`project-card-bar ${accent.bar}`} aria-hidden="true" />
      <div className="project-card-period">{project.period}</div>
      <h3>{project.title}</h3>
      <p className="project-card-summary">{project.summary}</p>
      <div className="project-card-tags">
        {project.tags.map((t) => <span className={accent.chip} key={t}>{t}</span>)}
      </div>
      <span className="project-card-cta">
        View case study <ArrowUpRight size={14} />
      </span>
    </Card>
  );
}

export default function Projects() {
  return (
    <div className="page container">
      <div className="section-head">
        <h2 className="h2">Selected work</h2>
        <p className="lede">
          Projects that show how I think, not just what I shipped. Click through for the full write-up, live links, and a peek at the code.
        </p>
      </div>

      {/* Major Projects */}
      <section className="projects-group" aria-labelledby="major-projects-heading">
        <div className="projects-group-head">
          <div className="flex items-center gap-3">
            <h3 id="major-projects-heading" className="projects-group-title">Major projects</h3>
            <span className="chip">{majorProjects.length}</span>
          </div>
          <p className="projects-group-sub">
            Production systems, full-stack web apps, and co-founded products.
          </p>
        </div>

        <div className="card-grid">
          {majorProjects.map((p, idx) => (
            <ProjectCard
              key={p.slug}
              project={p}
              accent={MAJOR_ACCENTS[idx % MAJOR_ACCENTS.length]}
            />
          ))}
        </div>
      </section>

      {/* Minor Projects */}
      <section className="projects-group mt-16" aria-labelledby="minor-projects-heading">
        <div className="projects-group-head">
          <div className="flex items-center gap-3">
            <h3 id="minor-projects-heading" className="projects-group-title">Minor projects</h3>
            <span className="chip chip-ochre">{minorProjects.length}</span>
          </div>
          <p className="projects-group-sub">
            Focused UI challenges, personal study tools, and vanilla JavaScript fundamentals.
          </p>
        </div>

        <div className="card-grid">
          {minorProjects.map((p, idx) => (
            <ProjectCard
              key={p.slug}
              project={p}
              accent={MINOR_ACCENTS[idx % MINOR_ACCENTS.length]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
