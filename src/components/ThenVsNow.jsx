
import { ArrowRight, Code2, GitBranch } from "lucide-react";

// Add your real NURA demo URL when ready.
// Leave empty to hide the link until then.
const NURA_DEMO_URL = "https://positive-parenting-xi.vercel.app/";

const rows = [
  {
    label: "01 / Role",
    before: [
      "L1 Software Engineering student learning JavaScript and React",
      "Looking for my first internship and trying to make my projects count",
    ],
    after: [
      "Frontend Engineering Intern at Koro LLC, a Santa Clara company",
      "Two contracts since April 30, 2026",
      "Co-founded NURA, a parenting PWA project",
    ],
  },
  {
    label: "02 / Stack",
    before: [
      "JavaScript (ES6+), React, HTML and CSS",
      "Git and GitHub",
      "Browser-based applications and localStorage",
    ],
    after: [
      "TypeScript, React and Next.js 16",
      "tRPC, Prisma, PostgreSQL and Supabase",
      "Microsoft Graph, Vercel Cron and Cloudflare Workers",
      "Notion, Telegram and pgvector",
    ],
  },
  {
    label: "03 / Projects",
    before: [
      "Smart Cart: cart state, quantity management, pricing rules, discounts and localStorage",
      "Product List: responsive product listing and event-driven interactions",
    ],
    after: [
      "Kally2: team-scheduling logic and Vitest tests in a Cal.com-based monorepo",
      "Speed-to-Lead: Microsoft Graph integration for a Merry Maids franchise, using Next.js API routes, Supabase and Vercel Cron",
      "Follow-up digest: Notion, Cloudflare Workers and Telegram; automated daily and moved to company-owned accounts",
      "NURA: parenting PWA with a RAG chatbot, built with React, TypeScript, Supabase and pgvector; submitted to a UNICEF Cameroon innovation challenge",
    ],
  },
  {
    label: "04 / How I work",
    before: [
      "Mostly independent, browser-based projects",
      "Logic and interface behavior were the main focus",
      "Limited exposure to backend services, automated tests and real stakeholders",
    ],
    after: [
      "Working within an existing codebase and shared repository",
      "Writing tests and integrating third-party APIs",
      "Building scheduled workflows and deployed tools",
      "Working from stakeholder briefs and real delivery constraints",
    ],
  },
];

function DiffList({ items, kind }) {
  const isAfter = kind === "after";

  return (
    <ul className="space-y-3 p-4 pb-5">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3 text-sm leading-relaxed"
        >
          <span
            aria-hidden="true"
            className={
              "mt-px shrink-0 font-mono font-semibold " +
              (isAfter
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-neutral-500 dark:text-neutral-400")
            }
          >
            {isAfter ? "+" : "−"}
          </span>

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DiffColumn({ title, kind, items }) {
  const isAfter = kind === "after";

  return (
    <div
      className={
        isAfter
          ? "bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100"
          : "bg-neutral-50 text-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-300"
      }
    >
      <div
        className={
          "border-b px-4 py-2 font-mono text-xs font-medium tracking-wider " +
          (isAfter
            ? "border-emerald-200/70 text-emerald-800 dark:border-emerald-900 dark:text-emerald-300"
            : "border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400")
        }
      >
        {title}
      </div>

      <DiffList items={items} kind={kind} />
    </div>
  );
}

export default function ThenVsNow() {
  return (
    <section
      id="growth"
      aria-labelledby="then-vs-now-title"
    >
      <header className="max-w-3xl">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
          The journey / April — October 2026
        </p>

        <h2
          id="then-vs-now-title"
          className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-5xl"
        >
          Six Months, One Diff.
        </h2>

        <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 dark:text-neutral-300">
          Before April 30, I was learning JavaScript and React,
          building small projects, asking questions and trying
          to understand what it would take to break into software
          engineering.
        </p>

        <p className="mt-4 max-w-2xl text-base leading-7 text-neutral-600 dark:text-neutral-300">
          On April 10, a recruiter at Koro LLC reached out after
          reviewing my application. By the end of the month, I had
          an internship opportunity. That first month was the
          beginning of a different kind of learning: working with
          an existing codebase rather than only building things
          from scratch.
        </p>
      </header>

      <div className="mt-10 overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-col gap-1 border-b border-neutral-200 bg-neutral-100 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-sm text-neutral-700 dark:text-neutral-200">
            portfolio.md
          </span>

          <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            April 30, 2026 → October 2026
          </span>
        </div>

        {rows.map((row) => (
          <div
            key={row.label}
            className="border-b border-neutral-200 last:border-b-0 dark:border-neutral-800"
          >
            <h3 className="px-4 pb-3 pt-5 font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {row.label}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <DiffColumn
                title="BEFORE"
                kind="before"
                items={row.before}
              />

              <DiffColumn
                title="NOW"
                kind="after"
                items={row.after}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <GitBranch
              size={18}
              aria-hidden="true"
              className="text-emerald-700 dark:text-emerald-300"
            />

            <h3 className="text-lg font-semibold text-neutral-950 dark:text-neutral-50">
              What actually changed?
            </h3>
          </div>

          <p className="mt-3 leading-7 text-neutral-600 dark:text-neutral-300">
            I moved beyond interface-only projects into the systems
            around them: integrations, authentication, deployments,
            scheduled jobs and tests. I also started learning to work
            from someone else's requirements, budget and deadlines.
          </p>

          <p className="mt-4 leading-7 text-neutral-600 dark:text-neutral-300">
            I haven't mastered everything, and I don't need to pretend
            I have. I'm building the fundamentals that will help me
            understand the code I write, explain my decisions and
            maintain the systems I contribute to.
          </p>
        </div>

        <div className="max-w-sm rounded-xl border border-neutral-200 p-5 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Code2
              size={18}
              aria-hidden="true"
              className="text-emerald-700 dark:text-emerald-300"
            />

            <h3 className="font-semibold text-neutral-950 dark:text-neutral-50">
              What comes next?
            </h3>
          </div>

          <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            Open-source contributions, including exploring Accord
            Project, and a remote engineering role where I can keep
            learning while contributing to real products.
          </p>

          {NURA_DEMO_URL && (
            <a
              href={NURA_DEMO_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 dark:text-emerald-300 dark:hover:text-emerald-200"
            >
              Explore NURA
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
