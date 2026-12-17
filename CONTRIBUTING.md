# Contributing to Post Space

Please submit improvements through pull requests to [myknightlight/postspace](https://github.com/myknightlight/postspace).

Pull requests are encouraged, not a condition added to the AGPLv3 license. You can exercise the rights granted by the license without submitting a pull request. The maintainer decides which changes to merge.

## Workflow

1. Open an issue to discuss substantial behavior or design changes before implementation.
2. Fork the repository and create a focused branch.
3. Install dependencies with `npm ci` and start `npm run dev`.
4. Keep changes focused. Preserve browser-only draft storage and backward compatibility with existing backups unless the proposed change explicitly addresses them.
5. Run `npm run build`, then start the production preview and run the relevant checks described in the README. Include screenshots for interface changes. Builds refresh third-party notices; include updated notices when changing dependencies.
6. Open a pull request describing the problem, the final behavior, validation, and any limitations.

Keep the README and in-app guidance consistent with user-visible changes. For formatting changes, document the syntax family (Basic, Extended, or HTML formatting), check Markdown/rich-text conversion, and consider backup, export, and offline behavior.

Never include credentials, personal documents, JSON backups, browser profiles, or local review captures. Test data is generated in disposable browser contexts; do not use real private drafts in tests.

## Contribution licensing

By submitting a contribution for inclusion, you agree to license it under GNU AGPL version 3 only (`AGPL-3.0-only`), except for clearly identified third-party material under compatible licenses. You retain copyright in your own contributions. Do not submit code you lack permission to contribute. Preserve third-party license and attribution notices.

No copyright assignment is requested. Do not add separate restrictions that conflict with AGPLv3.
