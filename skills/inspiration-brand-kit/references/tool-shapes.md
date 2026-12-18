# Tool output shapes (brand kit)

Shapes observed from the live server. Field names are stable; values are examples.

## generate_palette(color, mode="clone", neutral_tint_strength=0.0, find_similar=6)

```json
{
  "color": "#3455DB",
  "mode": "clone",
  "ramp": [
    {"name": "Lightest", "group": "Pastel", "hex": "#EAEEFB", "rgb": [234, 238, 251]},
    {"name": "Lighter", "group": "Pastel", "hex": "#D6DDF7"},
    {"name": "Light", "group": "Mid-Tone", "hex": "#7088E5"},
    {"name": "Main", "group": "Mid-Tone", "hex": "#3455DB"},
    {"name": "Dark", "group": "Mid-Tone", "hex": "#2944AF"},
    {"name": "Darker", "group": "Deep", "hex": "#142257"},
    {"name": "Darkest", "group": "Deep", "hex": "#0F1941"}
  ],
  "neutrals": ["same 7 steps, gray or brand-tinted"],
  "contrast": {
    "best_text_pair": {"bg": "#EAEEFB", "fg": "#0F1941", "ratio": 14.66, "level": "AAA"},
    "aa_pairs": [{"bg": "#EAEEFB", "fg": "#3455DB", "ratio": 5.22}],
    "aaa_pairs": ["..."],
    "aa_count": 9, "aaa_count": 5, "has_accessible_pair": true
  },
  "roles": [{"hex": "#3455DB", "role": "primary"}],
  "exports": {"json": "<string>", "css": "<string :root {...}>", "tailwind": "<string @theme {...}>"},
  "similar_palettes": []
}
```

Notes:
- `contrast` covers the brand ramp only, not neutrals or white. Run `analyze_palette` on your final semantic set.
- `exports.*` are strings ready to paste. Primary tokens are CSS custom properties named color-primary plus a step number, neutrals color-neutral plus a step number.
- `similar_palettes` can be empty. If the call errors with `find_similar` above 0, retry once with find_similar set to zero.

## analyze_palette(hexes)

```json
{
  "roles": [{"hex": "#F59E0B", "role": "primary"}],
  "contrast": {"best_text_pair": {}, "aa_pairs": [{"bg": "#F59E0B", "fg": "#0F1941", "ratio": 7.91}], "aaa_pairs": [], "aa_count": 3, "aaa_count": 2, "has_accessible_pair": true},
  "temperature": "cool",
  "harmony": "complementary",
  "hue_family": ["blue", "orange"],
  "saturation": {"mean": 73.1, "max": 92.1, "level": "neon"},
  "lightness": {"mean": 53.5, "range": 79.4, "level": "mid"},
  "color_descriptors": ["neon", "vibrant", "high-contrast", "cool"],
  "named_colors": [{"hex": "#0F1941", "name": "navy"}]
}
```

Notes:
- `aa_pairs` and `aaa_pairs` list passing pairs, capped to the highest-ratio few (compare with `aa_count` / `aaa_count`). A pair missing from the list may still pass: compute its WCAG ratio locally before treating it as a failure.
- `roles` is a heuristic and often labels the most saturated color as primary. Assign roles yourself.
- Include white (`#FFFFFF`) explicitly if it is your background or on-primary color; it is only checked if it is in the list.
- `color_descriptors`, `temperature`, and `hue_family` are good inputs for the `brand` profile in reference searches.

## search_inspiration with category="fonts"

Rows: `{"id": "fonts/cinzel", "title": "Cinzel", "category": "fonts", "subtype": "serif", "image_url": "...", "score": 0.99, "why": "elegant, editorial, serif"}`. `subtype` is the classification. `image_url` is the library's specimen image; `get_image(id)` shows it.

## suggest_pairing(id, limit=6)

```json
{
  "for": "fonts/<id>",
  "classification": "sans",
  "targets": ["serif", "slab"],
  "pairs": [
    {"id": "fonts/<id>", "title": "...", "subtype": "serif", "mood": [], "style": [], "summary": "...",
     "image_url": "...", "pairing_score": 0.62, "recommended_use": ["body", "editorial"]}
  ],
  "usage_note": "Pairs match complementary classifications and visual traits. Check recommended_use; a suggested pair is not automatically suitable for body text or UI."
}
```

## get_inspiration(ids, detail="full") on fonts

The full record includes `enrichment` with `classification`, `foundry`, `designer`, `license`, `has_italic`, `is_variable`, `contrast`, `weights`, `recommended_use`, `scripts`, `genre`. The standard detail omits enrichment and adds a `detail_note` saying so. A list of ids returns `{"returned", "items", "missing"}`.

## get_inspiration(id) on website-styles

Standard detail returns `palette` (hex list), `style`, `mood`, `industry`, `theme`, and a slimmed `design_system`: `colors`, `typography` (list of `{family, weight, role, substitute}`), `spacing.radius`, `theme`. `detail="full"` adds components and do/don't notes; rarely needed. A verbose search row (`verbose=true`) already carries `palette`, `style`, `industry`, and `tags`, which is enough when you only need the colors.

## render_specimen(id, text, size=72)

Success: `{"id", "text", "format": "<image format>", "mime_type": "<image mime type>", "encoding": "base64", "data": "...", "data_uri": "..."}` (`data` is base64; `data_uri` is the same image as a data URI). To save it, base64-decode `data` into a file in `.inspiration/specimens/` named after the specimen.

Failure when the font's files are missing (`specimen_unavailable`) or the render itself fails (`render_failed`): `{"error": "specimen_unavailable", "message": "...", "id": "fonts/<id>", "image_url": "..."}`. Treat both the same. This is common, and the failed call is wasted. Fall back to `get_image(id)`, which shows the library's own specimen, not the user's text.

## Errors

Plan status (`plan_required`), error codes, server errors and degraded mode are in `library-rules.md`. Specific to these tools: palette tools return a plain-text `error` on a bad hex or list (fix the input once), and `render_specimen` returns `specimen_unavailable` or `render_failed` when a font cannot be rendered (fall back to `get_image(id)`, above).
