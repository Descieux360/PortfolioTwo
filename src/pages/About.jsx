import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import Card from '../components/Card.jsx';
import Portrait from '../components/Portrait.jsx';
import { SITE } from '../data/site.js';
import { SKILL_GROUPS } from '../data/skills.js';
import { EXPERIENCE } from '../data/timeline.js';
import ThenVsNow from '../components/ThenVsNow.jsx';

const SKILL_CHIP_VARIANTS = ['chip', 'chip chip-lake', 'chip chip-sage', 'chip chip-ochre'];

const EXP_STYLES = {
  pine: {
    dot: 'bg-pine ring-pine-tint',
    org: 'text-pine',
    chip: 'chip',
    border: 'border-l-pine',
  },
  lake: {
    dot: 'bg-lake ring-lake-tint',
    org: 'text-lake',
    chip: 'chip chip-lake',
    border: 'border-l-lake',
  },
  ochre: {
    dot: 'bg-ochre ring-ochre-tint',
    org: 'text-ochre',
    chip: 'chip chip-ochre',
    border: 'border-l-ochre',
  },
};

export default function About() {
  return (
    <div className="page container">
      <div className="section-head">
        <h2 className="h2">About</h2>
      </div>

      <div className="about-grid">
        <Card className="about-card">
          <Portrait />
          <div className="fact">
            <span className="fact-label">Based in</span>
            <span>{SITE.location}</span>
          </div>
          <div className="fact">
            <span className="fact-label">Currently</span>
            <span className="text-pine font-medium">{SITE.currentlyAt}</span>
          </div>
          <div className="fact">
            <span className="fact-label">Role</span>
            <span className="text-right">Tech &amp; Product Eng.</span>
          </div>
          <div className="fact">
            <span className="fact-label">Next goal</span>
            <span className="text-ochre font-medium">GSoC 2027</span>
          </div>
          <div className="fact">
            <span className="fact-label">Open to</span>
            <span>Remote roles</span>
          </div>
        </Card>

        <div>
          <div className="bio">
            {SITE.aboutIntro.map((para, i) => <p key={i}>{para}</p>)}
          </div>

          {SKILL_GROUPS.map((group, idx) => {
            const chipClass = SKILL_CHIP_VARIANTS[idx % SKILL_CHIP_VARIANTS.length];
            return (
              <div className="skill-group" key={group.label}>
                <div className="skill-group-label">{group.label}</div>
                <div className="skill-group-items">
                  {group.items.map((item) => <span className={chipClass} key={item}>{item}</span>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Experience Section */}
      <section className="exp-section" aria-labelledby="experience-heading">
        <div className="section-head">
          <h2 id="experience-heading" className="h2">Experience</h2>
          <p className="lede">Roles across internal tooling, workflow automation, and production frontend systems.</p>
        </div>

        <div className="exp-timeline">
          {EXPERIENCE.map((item) => {
            const style = EXP_STYLES[item.accent] ?? EXP_STYLES.pine;
            return (
              <article key={item.id} className="exp-entry">
                <div className="exp-rail" aria-hidden="true">
                  <span className={`exp-dot ${style.dot}`} />
                </div>

                <Card className={`exp-card ${style.border}`}>
                  <div className="exp-card-top">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="exp-role">{item.role}</h3>
                        {item.current && <span className="chip chip-sage">Present</span>}
                      </div>
                      <div className="exp-org-row">
                        <span className={`font-semibold ${style.org}`}>{item.org}</span>
                        <span className="text-ink-dim">·</span>
                        <span className="text-ink-soft">{item.type}</span>
                      </div>
                    </div>

                    <div className="exp-meta">
                      <span className="exp-meta-item">
                        <Calendar size={13} aria-hidden="true" />
                        {item.period}
                      </span>
                      <span className="exp-meta-item">
                        <MapPin size={13} aria-hidden="true" />
                        {item.location}
                      </span>
                    </div>
                  </div>

                  <p className="exp-summary">{item.summary}</p>

                  {item.highlights?.length > 0 && (
                    <ul className="exp-highlights">
                      {item.highlights.map((bullet) => (
                        <li key={bullet} className="exp-highlight-item">
                          <span className="exp-bullet" aria-hidden="true" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.focusAreas?.length > 0 && (
                    <div className="exp-focus-wrap">
                      <span className="exp-focus-label">Focus areas</span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.focusAreas.map((area) => (
                          <span key={area} className={style.chip}>{area}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </article>
            );
          })}
        </div>
      </section>

      <div className="mt-20">
        <ThenVsNow />
      </div>
    </div>
  );
}
