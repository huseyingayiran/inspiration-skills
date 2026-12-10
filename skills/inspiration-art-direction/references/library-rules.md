# Library rules: plan, errors and the image fallback

Shared by every PANO skill. Read it when a tool returns an error, `plan_required` or `capped`, when a result carries a `notice`, or when `get_image` fails.

## Plan and calls

- Every PANO account starts with a 14-day free trial of everything in Pro, with no card. After the trial, PANO needs Pro. On a trial or on Pro there is no call allowance.
- Keep runs lean anyway: every call costs time and context. Batch: `get_image` takes up to 6 ids, `get_inspiration` takes a list. Never loop one call per item.
- A result containing `"status": "plan_required"` is not an error. It means the account's free trial has ended (`"reason": "trial_ended"`, with the date in `trial_ended_at` when known) and the account is not on Pro. Every tool answers this way until the account has Pro, so stop calling PANO tools at once and do not retry. Tell the user in plain words what the `message` says: the trial ended (give the date if there is one), PANO needs Pro to keep working, and nothing in their account is deleted. The connection stays as it is; they do not need to reconnect. If the result carries `upgrade_url`, give that link. Without one (some clients get none), say the account needs Pro and add no link of your own. Finish with what you already have and mark any step you could not run as skipped or unchecked.
- An older server version may answer with `"status": "quota_exhausted"` instead. Stop calling PANO tools, relay that result's `message` as written, and finish with what you already have. Do not describe it as a trial ending.
- A successful result may carry a `notice`, for example that the trial ends in 2 days. Pass it on to the user once, in one line, and keep working.
- A search result with `"capped": true` means the server clamped the results to a preview window, so `has_more` is false. Do not page further with `offset`; refine the query or filters instead.
- Zero results come back with `suggestions`. Retry once with one suggestion or with one filter removed, tell the user what you relaxed, then move on.

## Error codes

Errors look like `{"error": "<code>", "message": "..."}`. Branch on the code:

| Code | Do |
|---|---|
| `subscription_required`, `invalid_api_key`, `no_api_key`, `unauthorized` | Not signed in or bad key: give the sign-in step from `setup.md` |
| `not_found` | Wrong id: re-search. Never guess an id |
| `rate_limited` | Wait, then retry once |
| `unreachable`, `lookup_failed`, `list_failed`, `create_failed`, `add_failed` | The boards service did not answer: retry once, then tell the user the board step did not happen. Never report a save you did not get a `board_url` for |
| `invalid_title`, `invalid_board`, `invalid_item_ids`, `nothing_to_save` | Bad input: fix it once (boards are addressed by id or slug from `list_my_boards`, items by ids returned in this run) |
| `forbidden`, `system_board` | The board is not the user's, or is a built-in board that cannot take this change: say so and offer another board |
| `board_limit`, `item_limit` | The account's board or item limit is reached: say so, do not retry |
| `specimen_unavailable`, `render_failed` | `render_specimen` could not set custom text in this font: view the library's own specimen with `get_image(id)` and say the user's text was not rendered |
| `<prose>` from a palette tool or `search_x_bookmarks` | Palette: bad hex or list, fix the input once. Bookmarks: temporarily unreachable, retry once. Then move on |
| Any code on a single id | Skip that id |

A `get_image` reply starts with a manifest (`order`, `errors`). Ids under `errors` returned no image: drop them and never describe an image you did not receive.

## Server errors and degraded mode

Server errors may arrive as plain tool errors with no code (for example "no such table").

1. Retry the failed call once with lighter arguments: drop `verbose`, `brand` and extra filters.
2. If it fails again, continue without that step and say so.
3. If the same server error hits two different tools, treat the server as degraded. Skip the remaining optional database-backed calls (`get_inspiration`, `similar_items`, `list_facets`, `suggest_pairing`, `render_specimen`, searches with `brand`). Keep plain `search_inspiration` and the palette tools (`generate_palette` with `find_similar=0`, `analyze_palette`). View images through the fallback below, and say in your answer which steps were degraded.

If `list_facets` errors, keep using the filter values written in the skill and its references; drop a filter only if a search returns zero results.

## Image fallback when `get_image` fails

Every search row carries a public `image_url`. Viewing it needs no tool call.

Requires `curl`. Converting and cropping uses ImageMagick (`magick`, or `convert` on ImageMagick 6); without it, see the last step.

1. `mkdir -p .inspiration-out/refs`, and add `.inspiration-out/` to the project's `.gitignore` if it has one.
2. Download each image: `curl -sL -o .inspiration-out/refs/<n>.webp <image_url>`.
3. Downscale to about 1400px wide and crop very tall captures (some are 10000+ px) to the top: `magick .inspiration-out/refs/<n>.webp -resize 1400x -crop 1400x2400+0+0 +repage .inspiration-out/refs/<n>.png`. This also converts webp for viewers that cannot read it.
4. Open the file with the host's image-capable file reader. A web fetch tool that returns a text summary does not count as viewing.
5. Without ImageMagick: on macOS use `sips -s format png -Z 1400 <n>.webp --out <n>.png` (no crop); otherwise open the webp directly if the reader supports it. If nothing can display an image, do not describe it.
