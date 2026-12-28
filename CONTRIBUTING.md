# Contributing

Thanks for helping improve Scholarship Tracker OSS. This project is a static, local-only web app: please keep student data in the browser and avoid adding a backend, analytics, or third-party trackers.

## Local development

1. Fork and clone the repository.
2. Use Node.js 22 or newer.
3. Install dependencies and start the app:

```bash
npm ci
npm run dev
```

4. Before opening a pull request, run the same checks as CI:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Pull requests

- Keep changes focused and describe the user-facing effect.
- Add or update unit tests when you change counting, deadlines, filtering, sorting, or import/export behavior.
- Use fictional sample data only. Do not commit real names, emails, transcripts, or essays.
- Match the existing UI patterns for forms, confirmation dialogs, and light/dark themes.

## Reporting issues

Include the browser, steps to reproduce, and whether the problem involves localStorage, import/export, or a specific scholarship/essay field.
