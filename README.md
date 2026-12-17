# Post Space

An offline-first Markdown, rich-text, and checklist editor for self-hosting.

From thought to draft.

Repository: [myknightlight/postspace](https://github.com/myknightlight/postspace).

## Run locally

Use Node.js 24 LTS or newer and npm. Run `npm ci`, then `npm run dev`. For offline behavior, run `npm run build` and `npm run preview -- --port 4173`, then open http://127.0.0.1:4173/ and wait for **Offline ready**.

## Features and storage

A desktop notebook layout with light and dark themes.

Fonts are bundled locally for offline use. Theme and writing-font preferences persist in localStorage; the default theme follows the system until you choose one. Drafts remain in IndexedDB.

Drafts, trash, and up to 30 history snapshots per document live in IndexedDB in the current browser profile. Export JSON backups to move drafts between browsers or origins. Preview storage will not automatically transfer to post.space.fast.

In **Trash**, select a draft to **Restore** or **Delete permanently**. **Empty Trash** removes every trashed draft, including any hidden by search. Both permanent-deletion actions require confirmation and remove the selected drafts' content, images, saved history, and session undo entries. Drafts outside Trash and previously downloaded backups are kept. Permanent deletion cannot be undone in the app; an earlier backup can be imported if needed. Deletions are only applied to the workspace after browser storage confirms the write.

Markdown is the document format; rich text converts through Turndown. Basic formatting, tables, code languages, tasks, footnotes, highlights, formulas, and the supported HTML formatting are preserved through ordinary rich-text edits. Unsafe HTML and remote images are excluded. Arbitrary pasted HTML is sanitized and unsupported formatting may be removed.

Writing tools include search and replace in Markdown source, folders and tags, a document outline, per-draft word goals, checklist editing, version comparison and restore, and keyboard shortcuts.

- **Tools:** find and replace, document outline, folders/tags/goal settings, print/PDF options, and keyboard shortcuts.
- **From template:** Formatting reference, Meeting notes, Article outline, Journal entry, Project brief, and Task list.
- **Draft options (…):** duplicate a draft, compare and restore saved versions, or move a draft to Trash.
- **Export:** Markdown, standalone HTML, clipboard copying, and print/PDF options.

Print/PDF options provide A4 or Letter and 5–40 mm margins. Choose **Save as PDF** in the browser's print dialog. Printing uses a separate light document and does not change the editor theme.

### Formatting compatibility

The toolbar separates syntax families without changing or removing document content:

| Group | Features | Compatibility |
| --- | --- | --- |
| Basic | Headings, bold, italic, links, lists, quotes, inline/fenced code, dividers, images | CommonMark syntax; syntax highlighting is a viewer feature |
| Extended | Tables, tasks, strikethrough | GitHub Flavored Markdown-style extensions |
| Extended | Footnotes, `==highlight==`, `$inline math$`, `$$` display math blocks | Require a compatible viewer; support varies |
| HTML formatting | Underline, superscript/subscript, alignment, colours, details/summary, page breaks, image captions and sizing | Embedded restricted HTML; GitHub and other viewers may strip styles or tags |

Superscript/subscript extension syntax (`^text^`, `~text~`) also renders; toolbar buttons insert explicit HTML. Highlighting supports JavaScript, TypeScript, HTML/XML, CSS, Python, JSON, Bash, and SQL. Math uses KaTeX to generate MathML locally, with no external rendering service. Not every LaTeX command is supported. Currency expressions should not be enclosed in dollar delimiters unless intended as math.

Use **HTML export** to preserve this application's rendered formatting, images, and MathML formulas. Use **Markdown export** when you want editable source; its appearance in other applications depends on their renderer. Page breaks apply when printing; screen previews show a marker.

Choose **From template → Formatting reference** to try the syntax families. Formula source and footnote definitions are protected in rich text to preserve their Markdown; edit their source in Markdown mode.

Local PNG/JPEG/WebP/GIF images up to 2 MB each are embedded as data URLs. They remain in JSON backups, Markdown source, and standalone HTML exports. External images are blocked. Some other viewers, including GitHub, may block embedded image data URLs even though the image syntax is standard Markdown. Large image-heavy documents consume more browser storage; back them up regularly. Rich-text image caption/size editing is available after clicking the image or caption. Undo/redo is per document for the current session, with up to 100 steps and a memory budget; persistent version history remains separate.

Production builds install a service worker and cache the app shell and built assets after the first online visit. The UI shows when offline preparation completes. Installation availability depends on the browser.

## Testing

Start the production preview on port 4173, then run `npm test`. On Windows tests use installed Microsoft Edge by default. On Linux/macOS, install Chromium with `npx playwright install chromium`. Set `PLAYWRIGHT_CHANNEL=chromium` to select it explicitly on Windows.

Validation: `node verify.mjs` checks IndexedDB reload, mode conversion, sanitized preview, file downloads, formatted clipboard, backup/import, trash/restore, offline reload, responsive layouts and dark mode. Tests use disposable browser profiles; review captures and downloads are ignored by Git.

`node verify-design.mjs` checks explicit theme toggles, persisted preferences, wrapped mobile titles, and offline fonts. `prepare-offline.mjs` runs after the production build to include built assets and fonts in the offline precache.

`node verify-features.mjs` tests the new workflows, rich-text task preservation, metadata backup/import, print frame settings, offline checklist editing, and mobile layouts. The print invocation is intercepted in automation; the OS print dialog and a physical printer are not automated.

`node verify-formatting.mjs` checks rich-text conversion of the supported formatting, rendering, image insertion/export, undo/redo, compatibility toolbar groups, and offline use. Third-party notices are refreshed from the lockfile during each build by `sync-notices.mjs`.

`node verify-distribution.mjs` checks the source archive's required files and exclusions, the source-download menu, license notices, and offline license access.

`node verify-trash.mjs` checks permanent deletion, Empty Trash, confirmation/cancellation, storage-failure handling, preserved drafts, empty-workspace reload, and offline deletion using disposable test drafts.

## Self-host

1. Download or clone the source, then run `npm ci`.
2. For another hostname, update the canonical URL in `index.html`, the sitemap URL in `public/robots.txt`, and the homepage URL in `public/sitemap.xml` to your deployment's HTTPS address. The repository defaults point to `https://post.space.fast/` and allow search indexing.
3. Run `npm run build`, then upload the **entire contents of `dist/`** to your static host, including the source archive, licenses, fonts, service worker, and notices.
4. Serve from the **root of a dedicated origin**, such as `https://notes.example.com/`, using HTTPS. Subdirectory hosting, including a default GitHub project Pages path, is not currently supported. No database or server-side runtime is needed.
5. Keep the **Source & license** menu and source download available. Rebuild after modifications so `source.tar.gz` matches the application you deploy. Review AGPLv3's source-availability requirements when distributing or operating modified versions.

The build creates an application source archive containing source files, lockfile, build scripts, tests, and notices. Unmodified npm dependencies are installed using the lockfile. See `THIRD_PARTY_NOTICES.md` for their licenses.

Changing the hostname does not move browser drafts: back up and import your data. Clearing browser data or storage eviction can remove documents. Simultaneous editing across tabs is not coordinated; use one editing tab at a time. No accounts, cloud sync, telemetry, or remote fonts are implemented. The app requests its files from your host; host-injected scripts and analytics are outside its control.

## Contribute

Please submit improvements through [pull requests](https://github.com/myknightlight/postspace/pulls). Read [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests are encouraged, not an extra condition on your AGPLv3 rights. The maintainer decides which changes to merge.

## License

Original application code: **GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)**. See [LICENSE](LICENSE) and [COPYRIGHT](COPYRIGHT). You may use, modify, and redistribute the application under that license. Preserve notices and meet the applicable source-availability obligations.

Copyright (C) 2026 Knight Light and Post Space contributors. Contributors retain rights in their contributions. Third-party libraries, icons, and fonts retain their original licenses and copyrights; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Your documents remain yours. The application is provided without warranty to the extent permitted by applicable law.
