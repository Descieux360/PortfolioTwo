# Portfolio UI/UX Design Guide

This document records the design system, layout invariants, component patterns, and engineering constraints for **Descieux Philippe Michel's** portfolio. Use it as the source of truth before modifying existing UI or adding new pages and components.

---

## 1. Aesthetic Direction & Core Principles

- **Identity**: Warm editorial paper in light mode, deep forest canopy in dark mode — calm, technical, and grounded in Philippe's work (internal tooling, workflow automation, scheduling systems, and learning tools).
- **Square geometry for surfaces**: Every card, panel, notice banner, diff table, and code container uses **square corners (`rounded-none` / `border-radius: 0`)**. Reserve `rounded-full` strictly for circular portraits, round icon buttons, status dots, and tag chips/badges.
- **Restraint over decoration**:
  - Do not add ALL-CAPS eyebrow labels above every heading.
  - Do not use numbered markers (`01 / ...`) unless the content is genuinely a sequence.
  - Do not accent a single word in a headline with rainbow colors; subtle italic `<em>` in `pine` is acceptable when used sparingly.
  - Keep body copy concise and readable (`max-w-[54ch]` to `68ch`).
- **Performance first**: Keep the production JS bundle lean. Do not add heavy runtime libraries (e.g., Three.js or extra icon packs) when native CSS, HTML5 Canvas, inline SVGs, or `lucide-react` can do the job cleanly.

---

## 2. Color Palette & Semantic Tokens

All colors live as CSS custom properties in `src/index.css` (`@theme` for light mode and `.dark` for dark mode). **Never hardcode Tailwind palette utilities like `emerald-*` or `neutral-*` in components** — always use the semantic tokens so light and dark themes stay synchronized automatically.

| Token | Light | Dark (`.dark`) | Intended Role |
| --- | --- | --- | --- |
| `--color-bg` | `#f6f4ee` | `#10160f` | Page canvas (warm paper / forest canopy) |
| `--color-bg-alt` | `#ece8dc` | `#161f16` | Subtle inset backgrounds, table headers, code headers |
| `--color-surface` | `#fffdf8` | `#19221a` | Primary card & editor surface |
| `--color-surface-warm` | `#faf7ef` | `#1d271e` | Warm editorial panels (Home about band, toggle cards) |
| `--color-ink` | `#1b211d` | `#f1efe6` | Primary text & headings |
| `--color-ink-soft` | `#4e5953` | `#b8c2b7` | Body paragraphs, secondary descriptions |
| `--color-ink-dim` | `#7b847a` | `#7e8b82` | Timestamps, muted metadata, line numbers |
| `--color-line` | `#ddd7c5` | `#29342b` | Standard hairline borders & dividers |
| `--color-line-strong` | `#c9c1ab` | `#39483c` | Ghost button borders, stronger structural dividers |
| `--color-pine` / `-tint` | `#24493d` / `#e2ede6` | `#7fbfa0` / `14%` | Primary brand, CTAs, active nav, current role (`Cognitivv`) |
| `--color-pine-deep` | `#18352c` | `#9ed4b8` | Primary button hover & high-contrast emphasis |
| `--color-lake` / `-tint` | `#2b5f86` / `#e2edf5` | `#7ec0e6` / `14%` | Secondary brand, dates/ranges, Koro experience, technical tags |
| `--color-ochre` / `-tint` | `#a86b18` / `#f5ead4` | `#e4b663` / `14%` | Warm sunlit accents, logo dot, active nav bar, GSoC 2027, folder icons, live overlap needle |
| `--color-clay` / `-tint` | `#9e472c` / `#f4e3dc` | `#e39378` / `14%` | Blog category pills, `undefined` 404 code pill, form errors |
| `--color-sage` / `-tint` | `#2b6f64` / `#dfeeeb` | `#6ec4b6` / `14%` | Live status dot, `Present` & `Open to remote roles` chips |
| `--color-plum` / `-tint` | `#6d4682` / `#ede5f2` | `#c49fd9` / `14%` | Syntax numbers/constants & secondary accents |

### Semantic Chip Classes
Use `.chip` (default pine) with `.chip-lake`, `.chip-ochre`, `.chip-clay`, `.chip-sage`, or `.chip-plum` to encode categories visually instead of rendering every tag in one flat color.

---

## 3. Typography

Loaded in `index.html` and mapped in `src/index.css`:

- **Display (`--font-display`)**: `Newsreader`, Georgia, serif — headings (`h1`–`h4`), hero display name, logo, card titles.
- **Body (`--font-body`)**: `IBM Plex Sans`, sans-serif — UI controls, paragraphs, form labels, navigation.
- **Monospace (`--font-mono`)**: `IBM Plex Mono`, monospace — live clock, dates, file paths, code blocks, line numbers, focus/status metadata.

---

## 4. Critical Layout & Viewport Invariants

Follow these rules whenever changing layout CSS so nothing regresses:

1. **Pixel-for-pixel navbar & section alignment (`.container`)**
   - In Tailwind CSS v4, `.container` is a built-in utility in `@layer utilities` that expands to `1280px` / `1536px` on wide viewports.
   - To prevent the `fixed` navbar from overflowing wider than in-flow sections, `.container` is defined **unlayered** in `src/index.css` (`width: 100%; max-width: 1120px; margin-inline: auto; padding-inline: 2rem;` and `1.5rem` on `<= 640px`).
   - `Nav.jsx` wraps `.nav-inner` inside `.container` so the navbar bar, scrolled border, logo, and right-side icons align pixel-for-pixel with every section below.

2. **Fixed navbar anchor scroll offset**
   - The navbar is `fixed top-0` with height `h-20` (`5rem` / `80px`).
   - `html` sets `scroll-padding-top: 5rem;` so in-page anchor links (`#now`, `#growth`, etc.) land cleanly below the navbar without covering section headings.

3. **Full-viewport (`100vh`) pages with zero empty gap below the footer**
   - `.app` in `src/App.jsx` is `min-h-screen flex flex-col`.
   - Full-viewport pages (`.notfound-page`, `.contact-page`) use `flex-1 flex flex-col` across **all** screen sizes (never apply `flex-none` on mobile). This guarantees:
     - `fixed navbar + page content + footer = 100vh` when content is short (no empty space below the footer at any width, including `<= 639px`).
     - The page still expands naturally whenever content grows taller than the viewport (e.g., when the timezone overlap widget opens on Contact or on narrow mobile screens).

---

## 5. Page & Component Architecture

### Ambient Background (`src/components/ParticleField.jsx`)
- Pure HTML5 **2D Canvas** (~2KB, zero Three.js / WebGL overhead).
- Pre-renders four `24x24` radial dot sprites in the enriched palette (ochre, pine, lake, clay) once per theme toggle via `MutationObserver` on `<html class="dark">`.
- Scales particle count gently with viewport width (24–60 particles), caps DPR at `1.5`, pauses `requestAnimationFrame` when `document.hidden`, and renders a single static frame when `prefers-reduced-motion: reduce` is enabled.

### Home (`src/pages/Home.jsx`)
- **Hero (`.hero-editorial`, `min-h-screen`)**:
  - **Top bar**: Left-aligned status caption (`Role / Cognitivv / Open to remote roles`).
  - **Main 2-column grid (`.hero-main-grid`)**: Left holds the `Newsreader` display name, italic editorial line, tagline, and primary/ghost CTAs. Right holds `.hero-photo-slot` — a dedicated square portrait frame reserved for a future full-size photo (set `SITE.heroPhoto` in `src/data/site.js` to populate it automatically).
  - **Bottom bar**: `<Clock />` (the single `Yaoundé, Cameroon` location/time display in the hero) + inline GitHub/LinkedIn/Email links on the left, and the `Now & focus` (`#now`) scroll cue on the right.
- **Now & focus (`#now`)**: Dedicated 2×2 grid of square cards with color-coded `3px` left accent borders covering Cognitivv (pine), GSoC 2027 (ochre), NURA (lake), and Engineering craft (clay).
- **Selected work**: 3-column `.card-grid` matching the exact card dimensions on the Projects page.
- **About teaser & Recent writing**: Unified warm-surface `.home-about-panel` followed by a hairline-divided editorial post list (`.post-list` / `.post-row`).

### Projects (`src/pages/Projects.jsx` & `src/data/projects.js`)
- Separated into **Major projects** and **Minor projects** on the **same page** (no separate routes), driven by `tier: 'major' | 'minor'` on each entry in `src/data/projects.js`.
- **Card dimension invariant**: Both Major and Minor sections (and Home's Selected work) use the exact same 3-column `.card-grid` (`grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1`) so every project card maintains uniform, compact dimensions.

### About (`src/pages/About.jsx`, `src/data/timeline.js`, `src/components/ThenVsNow.jsx`)
- **Profile sidebar + Bio + Color-coded Skill Groups** (`pine`, `lake`, `sage`, `ochre`).
- **Experience timeline**: Vertical rail with color-coded active dots (`Cognitivv` current with `Present` sage pill, `Koro` prior internship, `NURA` product), date/location metadata, bulleted responsibilities, and Focus Areas chips.
- **ThenVsNow**: Theme-token-native Before/Now diff (`April 2026 — Present`) reflecting Koro → Cognitivv and GSoC 2027 goals.

### Contact (`src/pages/Contact.jsx` & `src/components/OverlapScheduler.jsx`)
- Fits `100vh` (navbar + contact grid + footer) by default while preserving full form proportions (`p-8`, `mb-5` fields, `min-h-[120px]` textarea).
- Clicking the **Timezone & availability** toggle card (`tz-toggle-card`) mounts `<OverlapScheduler />` directly below `.contact-grid` and expands the page naturally.
- `OverlapScheduler` shows a live 24-hour working-hours overlap strip between Yaoundé (`WAT`) and selectable hubs (Berlin/Paris, London, New York, San Francisco) using native `Intl.DateTimeFormat`.

### NotFound (`src/pages/NotFound.jsx`)
- Fits `100vh` including navbar and footer (`flex-1`), top hairline status bar (`Error 404 / <pathname>` + `undefined` clay chip), centered compact square-bordered `Search` loop (`size={42}`, `p-4`, no outer big frame) directly above the `404: Page not found` heading, `undefined` message, and primary/ghost CTAs. No redundant bottom route bar.

### Code Explorer (`src/components/CodeExplorer.jsx`)
- **Pinned IDE header (`.code-header`)**: Flush across the top of both GitHub file views and fallback snippets, showing the file's language icon, breadcrumb path (muted directory + crisp filename), line count, and a one-click Copy button.
- **Editor-style line numbers**: Tokenized output is split line-by-line into block-level `<div className="code-lines">` / `<div className="code-line">` rows (not inline `<span>` inside `<pre><code>`) with `\r\n` normalized, `white-space: pre`, `tab-size: 2`, and `select-none` right-aligned tabular line numbers so indentation is preserved and copying excludes line numbers.
- **Standard editor file icons (zero extra packages)**:
  - Custom geometric inline SVGs for **JS** (yellow vector `JS` letters), **TS** (blue vector `TS` letters), **JSX/TSX** (React atom), **Python** (interlocking blue/yellow logo), and **Markdown** (`M↓`).
  - `lucide-react` icons for **HTML** (orange `Code` `<>`), **CSS/Sass** (blue/pink `Hash` `#`), **JSON** (`Braces`), **package.json** (`Package`), **Git** (`GitBranch`), **Shell/Docker** (`Terminal`), **Config** (`Settings`), **SQL/GraphQL** (`Database`), **Images** (`Image`), and folders (ochre `Folder`/`FolderOpen`).

---

## 6. Where to Edit Content vs. Styles

- **Identity, bio, links, hero photo**: `src/data/site.js`
- **Projects & Major/Minor tiers**: `src/data/projects.js`
- **Experience & roles**: `src/data/timeline.js`
- **Skills**: `src/data/skills.js`
- **Blog posts**: `src/data/posts.js`
- **All design tokens & component CSS**: `src/index.css`

---

## 7. Verification Checklist for Future Changes

Before committing any UI update:
1. Run `npm run build` and confirm zero errors and a lean bundle size.
2. Check both **light** and **dark** modes (`.dark` class on `<html>`) — no hardcoded light-only or dark-only colors.
3. Verify desktop (`>= 1024px`) and mobile (`<= 640px`), especially:
   - Navbar left/right edges align pixel-for-pixel with section content.
   - `NotFound` and `Contact` (collapsed) fit `100vh` with zero empty gap below the footer at all widths.
   - All cards remain square (`rounded-none`).
   - Anchor links (`#now`, `#growth`) clear the fixed navbar.
