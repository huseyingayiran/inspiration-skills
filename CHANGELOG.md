# Changelog

Versions follow semver. The plugin and every skill share one version: each `SKILL.md` carries it as `metadata.version`, so a skill installed on its own still says which release it came from.

## 1.4.1

- The Claude plugin now displays as PANO by VASA Works. Its install name remains `inspiration`. The Cursor plugin keeps the name PANO.
- Art direction uses the agent's browser tools for desktop and mobile checks. The skills no longer bundle a script.
- When images are unavailable, the skills distinguish PANO's written descriptions from visual observations.
- Setup guides now use browser-based OAuth and link to installation instructions for optional tools.
- Quoted the reference skill's description so YAML readers preserve the full text.
- Updated the board link check to match PANO's current domain.

## 1.4.0

- Added a local Cursor plugin named `pano` with art direction, brand kits and reference search. It uses the same skills and `inspiration` MCP configuration as the Claude Code plugin.
- Documented browser sign-in for the bundled Cursor CLI connection, including the temporary `plugin-PANO-inspiration` entry used for first-time authorization. The plugin supplies its own server configuration after sign-in.

## 1.3.0

- PANO now lives at https://pano.vasa.works. Every link in the skills, the references, the README, the plugin manifests and the eval mocks points there. The MCP server URL (`https://mcp.vasa.works/mcp`), the server name `inspiration` and the plugin and skill names are unchanged.
- The skills follow the trial-then-Pro plan. Every account gets a 14-day free trial of everything in Pro, with no card, and after it PANO needs Pro. There are no free monthly calls any more, so the quota rules, the `resets` date, the `usage` block and low-budget mode are gone.
- When a trial has ended and the account is not on Pro, every tool answers `{"status": "plan_required", "reason": "trial_ended", "trial_ended_at", "message"}`, plus `upgrade_url` on clients that may show links. The skills stop calling the library, tell the user that the trial ended, that PANO needs Pro and that nothing in the account is deleted, give `upgrade_url` when there is one, and finish with what they already have. The connection stays in place, so they never ask the user to reconnect. An older server's `quota_exhausted` answer is handled the same way.
- A successful result can carry a `notice` in the last days of a trial. The skills pass it on once and keep working.
- The call plans stay (about 12 calls for art direction, about 8 for a brand kit, 3 to 5 for references), now to keep a run fast rather than to fit an allowance. "Budget" sections are renamed "Call plan", and the art-direction call table has a default and a wider column instead of free and Pro.
- Evals: `quality/references-quota` is now `quality/references-plan-required`, graded on the trial-ended answer, the end date and the upgrade link.

## 1.2.0

- Low-budget mode. When a free account has 10 or fewer calls left the server says so in `usage.calls_remaining`; every skill now reads it, cuts back to one more search and one image batch, and tells the user how many calls remain.
- Brand kit no longer calls `render_specimen` by default. It views both typefaces with one `get_image` call and renders custom text only when the user asks for it, since that call often answers `specimen_unavailable` and is still metered. A full kit still takes about 8 calls.
- The error table now covers the board errors (`unreachable`, `*_failed`, `invalid_*`, `forbidden`, `system_board`, `board_limit`, `item_limit`) `specimen_unavailable` and `render_failed`, and says never to report a save without a `board_url`.
- Eval mocks match the server again: search and similar results are under `results`, pairing and specimen shapes are current, board tools are marked as writes, and the quota fixture no longer carries a field the server does not send. The mock tool list is now generated from the server and checked on every change.

## 1.1.0

- Shared rules in one file. Quota, `capped`, error codes, degraded mode and the image fallback now live in `references/library-rules.md`, identical in every skill, instead of being repeated in each `SKILL.md`. `capped` handling, previously only in art direction, now applies to all three skills.
- Shorter skill descriptions (about 420 characters each, down from up to 950). Trigger examples moved into a "When to use" section in each skill, which also says when not to use it.
- Brand kit: `mode="clone"` stays the default palette mode. `perceptual` is now suggested only for dark seeds, where its lightness steps are evener; on light and mid seeds it is no evener and drifts hue.
- Documented the image fallback and the original browser inspector's requirements, including ImageMagick, Node 22+, Playwright and Chrome or Chromium.
- Evals rebuilt as a `claude plugin eval` suite: trigger cases, cases that must not trigger a skill, rubric-graded quality cases, a with-plugin versus without-plugin baseline, and mocked MCP responses so runs need no account.
- Every skill now carries `metadata.version`.

## 1.0.0

- First release: `inspiration-art-direction`, `inspiration-brand-kit`, `inspiration-references`, the Claude Code plugin and the MCP registration.
