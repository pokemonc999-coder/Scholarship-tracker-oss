# Scholarship Tracker OSS

A privacy-first, open-source web app for college students to track scholarship applications and reuse essays. There is no backend and no account system. Every scholarship, checklist, and essay stays in the browser `localStorage` on the device you use.

## Features

- Scholarship dashboard with add, edit, and delete
- Fields for name, sponsor, award amount, deadline, application URL, status, essay requirement, no-marketing-consent verification, notes, and a linked essay
- Search, status and essay filters, and sorting by deadline, amount, or status
- Live deadline badges for overdue items and deadlines within 7 or 30 days
- Summary cards for total tracked awards, potential funding, submitted funding, and upcoming deadlines
- Per-scholarship checklists with completion progress
- Essay bank with create, edit, duplicate, tag, and delete
- Live word, character, paragraph, and reading-time counts
- Optional word and character limits with progress meters and over-limit warnings
- Copy-to-clipboard for pasting into application portals
- JSON export/import for the full workspace and CSV export for the scholarship table
- One-click fictional sample data and confirmed clear-all
- Responsive layout with light and dark mode

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Then open the local URL printed by Vite.

Useful scripts:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

## GitHub Pages deployment

This app builds to static files in `dist/` and uses relative asset paths plus hash routing, so it can be hosted on GitHub Pages.

### Option 1: GitHub Actions

1. Push this repository to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included `.github/workflows/pages.yml` workflow builds and deploys `dist/` on pushes to `main`.
4. After the workflow succeeds, open the Pages URL shown in the Actions run or in **Settings → Pages**.

### Option 2: Manual deploy from `dist/`

```bash
npm ci
npm run build
```

Publish the contents of `dist/` with any static host, or push that folder to a `gh-pages` branch.

If you deploy to a project site such as `https://<user>.github.io/<repo>/`, no extra Vite `base` change is required because the production build uses `base: './'`.

## Privacy notes

- Data never leaves the browser unless you export a JSON or CSV file yourself.
- Clearing site data in the browser also clears the tracker.
- Sample scholarships and essays are fictional placeholders.

## License

MIT. See [LICENSE](LICENSE).
