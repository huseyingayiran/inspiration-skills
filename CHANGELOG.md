# Changelog

Versions follow semver. The plugin and every skill share one version: each `SKILL.md` carries it as `metadata.version`, so a skill installed on its own still says which release it came from.

## 1.1.0

- Shared rules in one file. Quota, `capped`, error codes, degraded mode and the image fallback now live in `references/library-rules.md`, identical in every skill, instead of being repeated in each `SKILL.md`. `capped` handling, previously only in art direction, now applies to all three skills.
- Shorter skill descriptions (about 420 characters each, down from up to 950). Trigger examples moved into a "When to use" section in each skill, which also says when not to use it.
- Brand kit: `mode="clone"` stays the default palette mode. `perceptual` is now suggested only for dark seeds, where its lightness steps are evener; on light and mid seeds it is no evener and drifts hue.
- Requirements are stated: `curl` and ImageMagick for the image fallback (with a `sips` or direct-webp path when ImageMagick is missing), and Node 22+, `playwright-core` (downloaded by npx on first run) and a Chrome or Chromium for the inspector.
- Evals rebuilt as a `claude plugin eval` suite: trigger cases, cases that must not trigger a skill, rubric-graded quality cases, a with-plugin versus without-plugin baseline, and mocked MCP responses so runs need no account.
- Every skill now carries `metadata.version`.

## 1.0.0

- First release: `inspiration-art-direction`, `inspiration-brand-kit`, `inspiration-references`, the Claude Code plugin and the MCP registration.
