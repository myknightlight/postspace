# Post Space

An offline-first Markdown, rich-text, and checklist editor for self-hosting.

Repository: [myknightlight/postspace](https://github.com/myknightlight/postspace).

## Run locally

Use Node.js 24 LTS or newer and npm. Run `npm ci`, then `npm run dev`. For offline behavior, run `npm run build` and `npm run preview -- --port 4173`, then open http://127.0.0.1:4173/ and wait for **Offline ready**.

## Features and storage

Desktop notebook design: grey application chrome, burgundy selection, IBM Plex Sans controls, IBM Plex Mono Markdown, and Source Serif 4 reading text. Fonts are bundled locally. The light/dark toggle and reading-font selection persist in localStorage; the default theme follows the system until explicitly chosen. Drafts remain in IndexedDB.

Run `npm install`, `npm run build`, then `npm run preview -- --port 4173`.

Drafts, trash, and up to 30 history snapshots per document live in IndexedDB in the current browser profile. Export JSON backups to move drafts between browsers or origins. Preview storage will not automatically transfer to post.space.fast.

Markdown is the document format; rich text converts through Turndown. Embedded media and unsafe HTML are excluded. Advanced raw HTML and unsupported rich formatting are not preserved when editing in rich-text mode.

Production builds install a service worker and cache the app shell and built assets after the first online visit. The UI shows when offline preparation completes. Installation availability depends on the browser.

## Testing

Start the production preview on port 4173, then run `npm test`. On Windows tests use installed Microsoft Edge by default. On Linux/macOS, install Chromium with `npx playwright install chromium`. Set `PLAYWRIGHT_CHANNEL=chromium` to select it explicitly on Windows.

Validation: `node verify.mjs` checks IndexedDB reload, mode conversion, sanitized preview, file downloads, formatted clipboard, backup/import, trash/restore, offline reload, responsive layouts and dark mode. Tests use disposable browser profiles; review captures and downloads are ignored by Git.

`node verify-design.mjs` checks explicit theme toggles, persisted preferences, wrapped mobile titles, and offline fonts. `prepare-offline.mjs` runs after the production build to include built assets and fonts in the offline precache.

Writing tools: find/replace in Markdown source, folder and tag filters, heading outline, per-draft word goals, five templates, checklist editing, saved-version comparison and restore, and keyboard shortcuts. Tools are available from the editor's Tools menu. Print/PDF options provide A4 or Letter and 5–40 mm margins; select Save as PDF in the browser print dialog. Printing uses a separate light document frame and does not change the editor theme.

`node verify-features.mjs` tests the new workflows, rich-text task preservation, metadata backup/import, print frame settings, offline checklist editing, and mobile layouts. The print invocation is intercepted in automation; the OS print dialog and a physical printer are not automated.

## Self-host

1. Download or clone the source, then run `npm ci` and `npm run build`.
2. Upload the **entire contents of `dist/`** to your static host, including the source archive, licenses, fonts, service worker, and notices.
3. Serve from the **root of a dedicated origin**, such as `https://notes.example.com/`, using HTTPS. Subdirectory hosting, including a default GitHub project Pages path, is not currently supported. No database or server-side runtime is needed.
4. Keep the **Source & license** menu and source download available. Rebuild after modifications so `source.tar.gz` matches the application you deploy. Review AGPLv3's source-availability requirements when distributing or operating modified versions.

The build creates an application source archive containing source files, lockfile, build scripts, tests, and notices. Unmodified npm dependencies are installed using the lockfile. See `THIRD_PARTY_NOTICES.md` for their licenses.

Changing the hostname does not move browser drafts: back up and import your data. Clearing browser data or storage eviction can remove documents. Simultaneous editing across tabs is not coordinated; use one editing tab at a time. No accounts, cloud sync, telemetry, or remote fonts are implemented. The app requests its files from your host; host-injected scripts and analytics are outside its control.

## Contribute

Please submit improvements through [pull requests](https://github.com/myknightlight/postspace/pulls). Read [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests are encouraged, not an extra condition on your AGPLv3 rights. The maintainer decides which changes to merge.

## License

Original application code: **GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)**. See [LICENSE](LICENSE) and [COPYRIGHT](COPYRIGHT). You may use, modify, and redistribute the application under that license. Preserve notices and meet the applicable source-availability obligations.

Copyright (C) 2026 Knight Light and Post Space contributors. Contributors retain rights in their contributions. Third-party libraries, icons, and fonts retain their original licenses and copyrights; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Your documents remain yours. The application is provided without warranty to the extent permitted by applicable law.
