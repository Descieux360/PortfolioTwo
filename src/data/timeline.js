// Experience and milestones shown on the About page.

export const EXPERIENCE = [
  {
    id: 'cognitivv',
    role: 'Intern, Technology and Product Engineering',
    org: 'Cognitivv',
    type: 'Internship',
    period: 'Nov 2026 – Present',
    location: 'Alamo, California, United States · Remote',
    current: true,
    accent: 'pine',
    summary:
      'Working with the Technology and Product Engineering team at Cognitivv, contributing to internal tooling, business systems, and workflow automation.',
    highlights: [
      'Building internal tools, scripts, and automations to support business operations.',
      'Exploring API integrations and AI-assisted workflows, including Model Context Protocol (MCP) integrations.',
      'Configuring and supporting business systems and productivity tools.',
      'Researching technical challenges, evaluating solutions, and documenting implementations for maintainability.',
    ],
    focusAreas: [
      'Software Engineering',
      'Workflow Automation',
      'API Integrations',
      'AI Tooling',
      'Systems Administration',
    ],
  },
  {
    id: 'koro',
    role: 'Frontend Developer',
    org: 'Koro',
    type: 'Internship',
    period: 'Apr 2026 – Nov 2026 · 8 mos',
    location: 'Santa Cruz, California, United States · Remote',
    current: false,
    accent: 'lake',
    summary:
      'As a Frontend Developer Intern at a fast-paced startup, contributed to the end-to-end development of responsive web applications — building scalable, high-performance user interfaces while leveraging AI-driven development tools to accelerate the software lifecycle and maintain high code quality.',
    highlights: [
      'Shipped booking flows for Kally2, a Cal.com-based scheduling platform built on Next.js, tRPC, and Prisma in a Turborepo monorepo.',
      'Focused on responsive UI architecture, performance, and reliable automated test coverage across multi-tenant scheduling flows.',
    ],
    focusAreas: [
      'Next.js',
      'TypeScript',
      'tRPC',
      'Prisma',
      'UI Performance',
    ],
  },
  {
    id: 'nura',
    role: 'Co-founder & Lead Frontend Developer',
    org: 'NURA — Parentalité Positive',
    type: 'Product',
    period: '2026',
    location: 'Yaoundé, Cameroon',
    current: false,
    accent: 'ochre',
    summary:
      'Co-founded a progressive web app pairing a retrieval-augmented parenting chatbot (WhatsApp and web) with short micro-learning lessons, submitted to a UNICEF Cameroon innovation challenge.',
    highlights: [
      'Architected the React + TypeScript PWA interface and abstracted the LLM response layer for model flexibility.',
      'Integrated Supabase with pgvector retrieval and server-side Vercel Functions.',
    ],
    focusAreas: [
      'React',
      'TypeScript',
      'Supabase',
      'pgvector',
      'PWA',
    ],
  },
];

// Kept for backward compatibility if anything imports TIMELINE
export const TIMELINE = EXPERIENCE.map((item) => ({
  year: item.period,
  role: item.role,
  org: item.org,
  detail: item.summary,
}));
