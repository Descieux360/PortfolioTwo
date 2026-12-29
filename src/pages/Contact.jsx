import React, { useState } from 'react';
import { Mail, Github, Linkedin, Clock3, ChevronDown } from 'lucide-react';
import Card from '../components/Card.jsx';
import OverlapScheduler from '../components/OverlapScheduler.jsx';
import { SITE } from '../data/site.js';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [showOverlap, setShowOverlap] = useState(false);

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      return;
    }

    setStatus('sending');

    try {
      const response = await fetch('https://formspree.io/f/xzezbzgn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="contact-page container">
      <div className="contact-content">
        <div className="section-head contact-head">
          <h2 className="h2">Let&rsquo;s talk</h2>
          <p className="lede">
            Open to remote engineering roles, open-source collaboration, and GSoC 2027 mentorship conversations. If there&rsquo;s overlap with your team&rsquo;s hours or stack, I&rsquo;d like to hear from you.
          </p>
        </div>

        <div className="contact-grid">
          <div className="space-y-4">
            <div className="contact-links">
              <a href={`mailto:${SITE.email}`} className="card contact-link">
                <span className="w-9 h-9 rounded-lg bg-pine-tint text-pine flex items-center justify-center shrink-0">
                  <Mail size={17} />
                </span>
                <p className="contact-link-visible">{SITE.email}</p>
              </a>
              <a href={SITE.github} target="_blank" rel="noreferrer" className="card contact-link">
                <span className="w-9 h-9 rounded-lg bg-ochre-tint text-ochre flex items-center justify-center shrink-0">
                  <Github size={17} />
                </span>
                <p className="contact-link-visible">{SITE.github.replace('https://', '')}</p>
              </a>
              <a href={SITE.linkedin} target="_blank" rel="noreferrer" className="card contact-link">
                <span className="w-9 h-9 rounded-lg bg-lake-tint text-lake flex items-center justify-center shrink-0">
                  <Linkedin size={17} />
                </span>
                <p className="contact-link-visible">{SITE.linkedin.replace('https://', '')}</p>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowOverlap((prev) => !prev)}
              aria-expanded={showOverlap}
              aria-controls="contact-overlap-panel"
              className={`tz-toggle-card${showOverlap ? ' active' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-[0.76rem] text-ochre font-medium">
                  <Clock3 size={15} aria-hidden="true" />
                  <span>Timezone &amp; availability</span>
                </div>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`text-ink-dim transition-transform duration-200 ${showOverlap ? 'rotate-180 text-pine' : ''}`}
                />
              </div>
              <p className="mt-2 text-[0.86rem] text-ink-soft leading-relaxed text-left">
                Based in {SITE.location} ({SITE.timezoneLabel}, UTC+1). Replies usually go out within one or two business days.
              </p>
              <div className="mt-2.5 text-[0.82rem] font-semibold text-pine text-left">
                {showOverlap ? 'Hide live working-hour overlap' : 'Check live working-hour overlap'}
              </div>
            </button>
          </div>

          <Card className="contact-form">
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" type="text" value={form.name} onChange={handleChange('name')} />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange('email')} />
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange('message')} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>

              {status === 'error' && <p className="form-note error">Please fill in all fields correctly before sending.</p>}
              {status === 'sent' && <p className="form-note success">Message received — I&rsquo;ll reply within a couple of days.</p>}
            </form>
          </Card>
        </div>

        {showOverlap && (
          <div id="contact-overlap-panel" className="mt-8 pb-6 rise">
            <OverlapScheduler />
          </div>
        )}
      </div>
    </div>
  );
}
