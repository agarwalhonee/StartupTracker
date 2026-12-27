# Startup Intelligence Tracker

A client-side startup pipeline and ecosystem tracker built with pure HTML5, CSS3, and vanilla JavaScript—no frameworks, build steps, or backend required.

## Live Demo
`https://<your-username>.github.io/<tracker-repo-name>/`

## Key Features
- **Ecosystem Directory:** Browse pre-loaded sample startups or add new entries with sector, stage, funding notes, and website URLs.
- **Search & Filtering:** Filter by sector or stage and search by keyword in real time.
- **KPIs & Visuals:** Live summary counters and a CSS-animated sector breakdown chart.
- **Briefs & Export:** Generate a printable/copyable one-page brief modal and export data to CSV.
- **Theme & Persistence:** Light/dark theme toggle with session data saved locally in browser `localStorage`.

## Architecture & Scope
- **Pure Frontend:** All state rendering, filtering, and export logic live in `index.html`, `style.css`, and `app.js`.
- **Local Storage Only:** Data persists per browser in `localStorage` without a shared database, authentication, or live web scraping.
