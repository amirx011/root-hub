# Root Store

**Software with roots.** Handmade apps by [@amirx011](https://github.com/amirx011) — direct downloads, honest release notes and source you can read.

- **Live site:** https://amirx011.github.io/Root-Store/
- **Apps:** [Darky for Android](https://github.com/amirx011/Darky-Android) · [infinit](https://github.com/amirx011/infinit) · [Darky for Linux](https://github.com/amirx011/Darky)

## What's inside

- **App catalogue** — flagship cards for Darky for Android and infinit, with a full-width showcase for Darky for Linux.
- **Release radar** — every release pulled from GitHub Releases, with a filter per app, search-free browsing, and download dialogs that group assets by platform (Android APKs, Linux/Windows builds, checksums and SBOMs).
- **Download dialog** — an accessible native `<dialog>` with direct GitHub asset links, file sizes and recommended Linux packages first for Darky for Linux.
- **English-only interface** — clean left-to-right layout with no language switcher.
- **No backend** — a static Vite + React build deployed to GitHub Pages.

## GitHub-synced content

Everything sourced from GitHub stays in sync with GitHub:

- **Releases** — `src/data/releases.json` is generated from the GitHub Releases API, and every release card's version, date, notes, highlights and files are derived from that release's live GitHub data (no hand-written per-release copy).
- **Media** — app icons, banners and screenshots in `public/images/` are re-encoded from each app repository's default branch (`HEAD`), tracked by source hash in `scripts/media-manifest.json`. Deleting a mirrored file hides that artwork and shows the app logo instead (or the Root Store mark if the icon is gone too); deleting the source image in the app repository removes the mirror on the next sync, while a changed source hash restores it.
- **Live refresh** — the site renders the bundled data first, then revalidates all repositories directly against `api.github.com` on every load using ETag conditional requests (with the public ETags seeded in CI, so even the first visit's check is conditional), and again when the tab regains focus, when the connection returns, or every two minutes while open. Conditional 304 responses don't consume API rate limit.
- **CI sync** — [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the sync on every push, once a day, and on manual dispatch, commits any refreshed feed or media, then builds and deploys in the same run.

If GitHub is temporarily unreachable from a visitor's network, the most recently synced feed is shown with an explicit offline status.

```bash
# Refresh the static feed locally
GITHUB_TOKEN="$(gh auth token)" npm run sync:releases
```

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # preview the production build
```

Requires Node 22+.

## Badge

Link to the downloads section from any README:

```markdown
[![Root Store: download apps](https://img.shields.io/badge/Root%20Store-download%20apps-c8f24e?style=flat&labelColor=0b0d0c)](https://amirx011.github.io/Root-Store/#apps)
```

## Stack

React 19 · Vite 8 · hand-written CSS · self-hosted variable fonts (Space Grotesk, JetBrains Mono) · GitHub Pages.
