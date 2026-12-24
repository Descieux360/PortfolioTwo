import { ArrowUpRight, Code2, GitBranch } from 'lucide-react';

const NURA_DEMO_URL = 'https://positive-parenting-xi.vercel.app/';

const rows = [
  {
    label: 'Role',
    accent: 'text-pine',
    before: [
      'L1 Software Engineering student learning JavaScript and React',
      'Looking for my first internship and trying to make my projects count',
    ],
    after: [
      'Intern, Technology and Product Engineering at Cognitivv (Alamo, CA · Remote, Nov 2026 – Present)',
      'Completed an 8-month Frontend Developer internship at Koro (Apr – Nov 2026)',
      'Co-founded NURA, a parenting PWA project',
    ],
  },
  {
    label: 'Stack',
    accent: 'text-lake',
    before: [
      'JavaScript (ES6+), React, HTML and CSS',
      'Git and GitHub',
      'Browser-based applications and localStorage',
    ],
    after: [
      'TypeScript, React and Next.js 16',
      'tRPC, Prisma, PostgreSQL and Supabase',
      'Model Context Protocol (MCP), API integrations and workflow automation',
      'Microsoft Graph, Vercel Cron, Cloudflare Workers, Notion, Telegram and pgvector',
    ],
  },
  {
    label: 'Projects',
    accent: 'text-ochre',
    before: [
      'Smart Cart: cart state, quantity management, pricing rules, discounts and localStorage',
      'Product List: responsive product listing and event-driven interactions',
    ],
    after: [
      'Cognitivv: internal tools, scripts, workflow automations, API & MCP integrations, and business systems support',
      'Kally2 (at Koro): team-scheduling logic and Vitest tests in a Cal.com-based monorepo',
      'Speed-to-Lead & Follow-up digest: Microsoft Graph + Supabase + Vercel Cron, plus Notion + Cloudflare Workers + Telegram daily automation',
      'NURA: parenting PWA with a RAG chatbot, built with React, TypeScript, Supabase and pgvector; submitted to a UNICEF Cameroon innovation challenge',
    ],
  },
  {
    label: 'How I work',
    accent: 'text-sage',
    before: [
      'Mostly independent, browser-based projects',
      'Logic and interface behavior were the main focus',
      'Limited exposure to backend services, automated tests and real stakeholders',
    ],
    after: [
      'Building internal tooling, automations and business systems with a technology & product engineering team',
      'Working within existing codebases, shared repositories and AI-assisted workflows',
      'Writing tests, integrating third-party APIs and documenting implementations for maintainability',
      'Working from real stakeholder briefs, operational needs and remote delivery constraints',
    ],
  },
];

function DiffList({ items, kind }) {
  const isAfter = kind === 'after';

  return (
    <ul className="space-y-3 p-5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-[0.92rem] leading-relaxed">
          <span
            aria-hidden="true"
            className={`mt-px shrink-0 font-mono font-semibold ${
              isAfter ? 'text-pine' : 'text-ink-dim'
            }`}
          >
            {isAfter ? '+' : '−'}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DiffColumn({ title, kind, items }) {
  const isAfter = kind === 'after';

  return (
    <div className={isAfter ? 'bg-pine-tint/55 text-ink' : 'bg-bg-alt/55 text-ink-soft'}>
      <div
        className={`border-b px-5 py-2 font-mono text-[0.74rem] font-medium ${
          isAfter
            ? 'border-pine/20 text-pine'
            : 'border-line text-ink-dim'
        }`}
      >
        {title}
      </div>
      <DiffList items={items} kind={kind} />
    </div>
  );
}

export default function ThenVsNow() {
  return (
    <section id="growth" aria-labelledby="then-vs-now-title">
      <header className="max-w-3xl">
        <p className="font-mono text-[0.78rem] text-ochre mb-2">
          April 2026 — Present
        </p>

        <h2
          id="then-vs-now-title"
          className="h2"
        >
          Eight months, one diff.
        </h2>

        <p className="mt-4 max-w-[64ch] text-base leading-[1.72] text-ink-soft">
          Before April 30, I was learning JavaScript and React, building small projects,
          asking questions and trying to understand what it would take to break into
          software engineering.
        </p>

        <p className="mt-4 max-w-[64ch] text-base leading-[1.72] text-ink-soft">
          An eight-month Frontend Developer internship at Koro taught me how to ship inside
          an existing codebase, write tests and work from real delivery constraints. Since
          November 2026, I&apos;ve carried that forward as a Technology and Product
          Engineering Intern at Cognitivv — expanding into internal tooling, workflow
          automation, API and MCP integrations, and business systems.
        </p>
      </header>

      <div className="mt-10 overflow-hidden rounded-none border border-line bg-surface/90">
        <div className="flex flex-col gap-1 border-b border-line bg-bg-alt/80 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-sm text-ink">portfolio.md</span>
          <span className="font-mono text-xs text-lake">April 30, 2026 to Present</span>
        </div>

        {rows.map((row) => (
          <div key={row.label} className="border-b border-line last:border-b-0">
            <h3 className={`px-5 pb-2.5 pt-5 font-mono text-[0.8rem] font-medium ${row.accent}`}>
              {row.label}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-line/60">
              <DiffColumn title="Before" kind="before" items={row.before} />
              <DiffColumn title="Now" kind="after" items={row.after} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_320px] md:items-start">
        <div className="max-w-[64ch]">
          <div className="flex items-center gap-2.5">
            <GitBranch size={18} aria-hidden="true" className="text-pine" />
            <h3 className="text-[1.2rem] font-display text-ink">What actually changed?</h3>
          </div>

          <p className="mt-3 leading-[1.72] text-ink-soft">
            I moved beyond interface-only projects into the systems around them: internal
            tooling, workflow automations, API and MCP integrations, deployments, scheduled
            jobs and tests. I also learned to document implementations so teams can maintain
            what I build.
          </p>

          <p className="mt-4 leading-[1.72] text-ink-soft">
            I haven&apos;t mastered everything, and I don&apos;t need to pretend I have. I&apos;m
            building the fundamentals that will help me understand the code I write, explain
            my decisions and maintain the systems I contribute to.
          </p>
        </div>

        <div className="rounded-none border border-line bg-surface-warm/90 p-6">
          <div className="flex items-center gap-2.5">
            <Code2 size={18} aria-hidden="true" className="text-ochre" />
            <h3 className="text-[1.15rem] font-display text-ink">What comes next?</h3>
          </div>

          <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-soft">
            Preparing for Google Summer of Code (GSoC) 2027, open-source contributions
            (including exploring Accord Project), and growing in remote software
            engineering where I can keep learning while shipping real products.
          </p>

          {NURA_DEMO_URL && (
            <a
              href={NURA_DEMO_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine hover:text-ochre transition-colors"
            >
              Explore NURA
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
