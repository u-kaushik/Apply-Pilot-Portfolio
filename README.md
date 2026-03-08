# ApplyPilot Dashboard

**A real-time analytics dashboard for autonomous job applications.**

[Live Demo](https://demoapplypilot.netlify.app/) · Built with React 19 + Vite + Recharts

---

## The Problem

Modern job searching means applying to hundreds of roles across dozens of platforms. ApplyPilot automates that entire pipeline — discovery, scoring, resume tailoring, cover letters, and submission. But automation without visibility is just a black box.

This dashboard is the control surface. It gives you full transparency into what the system is doing, what it found, and where every application stands.

## Who It's For

- Engineers and professionals running ApplyPilot to automate their job search
- Anyone who wants a clear, data-driven view of their application pipeline
- Hiring managers or recruiters curious about what modern job-search tooling looks like

## Key Features

- **Overview Dashboard** — At-a-glance stats: total jobs found, applications submitted, score distribution, source breakdown, and pipeline conversion funnel
- **Jobs Browser** — Sortable, filterable table of every discovered job with AI match scores, company, location, salary, and direct links to postings
- **Application Tracker** — Track which jobs have tailored resumes, cover letters, and submission status across all platforms
- **Pipeline Visualization** — Sankey-style funnel showing how jobs move from discovery through scoring, tailoring, and application
- **Per-Card Inline Editing** — Edit any profile section (personal info, experience, skills, compensation, work authorization) independently without disrupting the page layout
- **Salary Range Validation** — Side-by-side min/max inputs with automatic correction (swaps if inverted, clamps expected salary to range)
- **API Key Management** — Configure LLM providers (Gemini, OpenAI, Anthropic) with masked key display, model selection for scoring and writing
- **Multi-Source Job Sites** — Categorized view of 35+ supported platforms: job boards, search engines, and remote-first sites
- **Dark/Light Theme** — System-aware theme toggle with full dark mode support
- **Fully Client-Side** — No backend required for the dashboard; runs on static JSON data, profile edits persist in localStorage

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 |
| Build | Vite 7 |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Vanilla CSS (custom properties, no framework) |
| Hosting | Netlify (static deploy) |

## Project Structure

```
dashboard/
├── public/
│   └── sample-data.json      # Demo dataset (24 jobs, full pipeline)
├── src/
│   ├── App.jsx                # Shell, routing, theme, data loading
│   ├── components/
│   │   ├── Overview.jsx       # Stats cards, charts, funnel
│   │   ├── JobsList.jsx       # Filterable jobs table
│   │   ├── Campaigns.jsx      # Application tracking
│   │   ├── Pipeline.jsx       # Pipeline visualization
│   │   └── Settings.jsx       # Profile editor, API keys, site list
│   └── index.css              # All styles (dark/light themes)
├── package.json
├── vite.config.js
└── eslint.config.js
```

## Getting Started

```bash
cd dashboard
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The app loads `sample-data.json` by default — no backend needed.

To build for production:

```bash
npm run build    # outputs to dashboard/dist/
```

## Screenshots

> Screenshots coming soon. Visit the [live demo](https://demoapplypilot.netlify.app/) to see it in action.

<!--
![Overview](screenshots/overview.png)
![Jobs List](screenshots/jobs.png)
![Settings](screenshots/settings.png)
-->

## Live Demo

**[demoapplypilot.netlify.app](https://demoapplypilot.netlify.app/)**

The demo runs on synthetic data — no real personal information or API keys are used.

## License

AGPL-3.0 — see [LICENSE](LICENSE) for details.
