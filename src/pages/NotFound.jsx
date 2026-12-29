import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Home, FolderKanban } from 'lucide-react';

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <section className="notfound-page" aria-labelledby="notfound-title">
      <div className="container notfound-inner">
        <div className="notfound-topbar rise [animation-delay:30ms]">
          <div className="flex flex-wrap items-center gap-2.5 text-[0.84rem] font-mono">
            <span className="text-ink font-medium">Error 404</span>
            <span className="text-line-strong" aria-hidden="true">/</span>
            <span className="text-ochre font-medium truncate max-w-[32ch]" title={pathname}>
              {pathname}
            </span>
          </div>
          <span className="chip chip-clay">undefined</span>
        </div>

        <div className="notfound-center rise [animation-delay:110ms]">
          {/* Visual Anchor: The "Detective" Loop */}
          <div className="notfound-loop-badge" aria-hidden="true">
            <Search size={42} strokeWidth={1.5} />
          </div>

          <h1 id="notfound-title" className="notfound-title">
            404: Page not found
          </h1>

          <p className="notfound-lede">
            We searched the entire component tree, but this route seems to be returning{' '}
            <code className="notfound-code">undefined</code>.
          </p>

          <p className="notfound-sub">
            The page you are looking for might have been removed, had its name changed, or never existed in the first place.
          </p>

          <div className="notfound-actions">
            <Link to="/" className="btn btn-primary">
              <Home size={16} aria-hidden="true" /> Back to home
            </Link>
            <Link to="/projects" className="btn btn-ghost">
              <FolderKanban size={16} aria-hidden="true" /> Browse projects
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
