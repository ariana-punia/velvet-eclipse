# Velvet Eclipse

Velvet Eclipse is a local-first gothic journal that combines daily planning, habit tracking, personal reflections, and an original monthly mystery.

## Features

- Seven journal sections with a responsive, animated book-inspired interface.
- Daily task and priority tracking, plus a habit ledger with real completion history.
- Perfect Days are calculated from completed daily tasks and habits; empty days do not count.
- Six original mystery clues remain sealed until five consecutive Perfect Days in the current month.
- A monthly calendar, private journal, and progress summaries derived from saved entries.
- Twelve original monthly mysteries, selected automatically from the current calendar month.
- No account, backend, paid API, voice narration, or audio requirement.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Publish with GitHub Pages

The repository's **Deploy Velvet Eclipse** GitHub Actions workflow builds and publishes the app to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** if Pages is not already configured.

The live site is [ariana-punia.github.io/velvet-eclipse](https://ariana-punia.github.io/velvet-eclipse/).

## Data and privacy

The app stores its structured journal data in this browser's `localStorage`. Data is not synced to an account or sent to a backend. Clearing browser storage removes the local journal, so keep a separate backup if the records matter to you.
