# Library rules: quota, errors and the image fallback

Shared by every Inspiration skill. Read it when a tool returns an error, `quota_exhausted` or `capped`, or when `get_image` fails.

## Budget and quota

- Free accounts get 50 metered calls per UTC month; Pro is unlimited. `list_facets` and `kit_target_for` are unmetered. Every other tool call is metered, including calls that error.
- Batch: `get_image` takes up to 6 ids, `get_inspiration` takes a list. Never loop one call per item.
- A result containing `"status": "quota_exhausted"` is not an error. Stop calling metered tools at once and do not retry. Tell the user the free monthly calls are used up, give the `resets` date from the result, and link https://inspiration.vasa.works/pricing. Finish with what you already have and mark any step you could not run as skipped or unchecked.
- A search result with `"capped": true` means the free preview window clamped the results, so `has_more` is false. Do not page further with `offset`; refine the query or filters instead.
- Zero results come back with `suggestions`. Retry once with one suggestion or with one filter removed, tell the user what you relaxed, then move on.

## Error codes

Errors look like `{"error": "<code>", "message": "..."}`. Branch on the code:

| Code | Do |
|---|---|
| `subscription_required`, `invalid_api_key`, `no_api_key`, `unauthorized` | Not signed in or bad key: give the sign-in step from `setup.md` |
| `not_found` | Wrong id: re-search. Never guess an id |
| `rate_limited` | Wait, then retry once |
| `<prose>` from a palette tool | Bad hex or list: fix the input once, then move on |
| Any code on a single id | Skip that id |

A `get_image` reply starts with a manifest (`order`, `errors`). Ids under `errors` returned no image: drop them and never describe an image you did not receive.

## Server errors and degraded mode

Server errors may arrive as plain tool errors with no code (for example "no such table").

1. Retry the failed call once with lighter arguments: drop `verbose`, `brand` and extra filters.
2. If it fails again, continue without that step and say so.
3. If the same server error hits two different tools, treat the server as degraded. Skip the remaining optional database-backed calls (`get_inspiration`, `similar_items`, `list_facets`, `suggest_pairing`, `render_specimen`, searches with `brand`). Keep plain `search_inspiration` and the palette tools (`generate_palette` with `find_similar=0`, `analyze_palette`). View images through the fallback below, and say in your answer which steps were degraded.

If `list_facets` errors, keep using the filter values written in the skill and its references; drop a filter only if a search returns zero results.

## Image fallback when `get_image` fails

Every search row carries a public `image_url`. Viewing it costs no metered call.

Requires `curl`. Converting and cropping uses ImageMagick (`magick`, or `convert` on ImageMagick 6); without it, see the last step.

1. `mkdir -p .inspiration-out/refs`, and add `.inspiration-out/` to the project's `.gitignore` if it has one.
2. Download each image: `curl -sL -o .inspiration-out/refs/<n>.webp <image_url>`.
3. Downscale to about 1400px wide and crop very tall captures (some are 10000+ px) to the top: `magick .inspiration-out/refs/<n>.webp -resize 1400x -crop 1400x2400+0+0 +repage .inspiration-out/refs/<n>.png`. This also converts webp for viewers that cannot read it.
4. Open the file with the host's image-capable file reader. A web fetch tool that returns a text summary does not count as viewing.
5. Without ImageMagick: on macOS use `sips -s format png -Z 1400 <n>.webp --out <n>.png` (no crop); otherwise open the webp directly if the reader supports it. If nothing can display an image, do not describe it.
