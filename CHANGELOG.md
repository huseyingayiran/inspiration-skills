# Changelog

Versions follow semver. The plugin and every skill share one version: each `SKILL.md` carries it as `metadata.version`, so a skill installed on its own still says which release it came from.

## 1.2.0

- Low-budget mode. When a free account has 10 or fewer calls left the server says so in `usage.calls_remaining`; every skill now reads it, cuts back to one more search and one image batch, and tells the user how many calls remain.
- Brand kit no longer calls `render_specimen` by default. It views both typefaces with one `get_image` call and renders custom text only when the user asks for it, since that call often answers `specimen_unavailable` and is still metered. A full kit still takes about 8 calls.
- The error table now covers the board errors (`unreachable`, `*_failed`, `invalid_*`, `forbidden`, `system_board`, `board_limit`, `item_limit`) `specimen_unavailable` and `render_failed`, and says never to report a save without a `board_url`.
- Eval mocks match the server again: search and similar results are under `results`, pairing and specimen shapes are current, board tools are marked as writes, and the quota fixture no longer carries a field the server does not send. The mock tool list is now generated from the server and checked on every change.

## 1.1.0

- Shared rules in one file. Quota, `capped`, error codes, degraded mode and the image fallback now live in `references/library-rules.md`, identical in every skill, instead of being repeated in each `SKILL.md`. `capped` handling, previously only in art direction, now applies to all three skills.
- Shorter skill descriptions (about 420 characters each, down from up to 950). Trigger examples moved into a "When to use" section in each skill, which also says when not to use it.
- Brand kit: `mode="clone"` stays the default palette mode. `perceptual` is now suggested only for dark seeds, where its lightness steps are evener; on light and mid seeds it is no evener and drifts hue.
- Requirements are stated: `curl` and ImageMagick for the image fallback (with a `sips` or direct-webp path when ImageMagick is missing), and Node 22+, `playwright-core` (downloaded by npx on first run) and a Chrome or Chromium for the inspector.
- Evals rebuilt as a `claude plugin eval` suite: trigger cases, cases that must not trigger a skill, rubric-graded quality cases, a with-plugin versus without-plugin baseline, and mocked MCP responses so runs need no account.
- Every skill now carries `metadata.version`.

## 1.0.0

- First release: `inspiration-art-direction`, `inspiration-brand-kit`, `inspiration-references`, the Claude Code plugin and the MCP registration.
