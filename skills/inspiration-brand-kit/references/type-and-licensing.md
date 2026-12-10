# Type selection and licensing

## Choosing the headline face

Start from the brand's personality, then pick a classification, then search.

| Personality | Try first | Filters to add |
|---|---|---|
| Trustworthy, professional, product | `sans` (grotesque, neo-grotesque) | `mood: ["professional"]` or `["trustworthy"]` |
| Premium, elegant, editorial | `serif` (high contrast, didone, transitional) | `mood: ["elegant"]` or `["sophisticated"]` |
| Friendly, warm, consumer | `sans` (humanist, rounded) or `slab` | `mood: ["friendly"]` or `["warm"]` |
| Technical, developer | `mono` or a tight grotesque | `mood: ["technical"]` |
| Bold, loud, campaign | `display` | `mood: ["bold"]` or `["energetic"]` |
| Handmade, playful | `script`, `handwritten`, or a soft `display` | `mood: ["playful"]` or `["fun"]` |

Mood values in the library: professional, trustworthy, friendly, bold, energetic, calm, elegant, technical, warm, premium, fun, playful, artistic, sophisticated, dramatic, dynamic, nostalgic, contemplative, confident. If a filter returns nothing, drop it and put the word in `query` instead.

## Pairing

- `suggest_pairing` looks across the opposite classification (sans pairs with serif or slab; serif pairs with sans; display, script, handwritten, and mono pair with sans or serif). If the user wants a single-family system (one sans for everything), skip pairing and check that the family has enough weights.
- Prefer contrast in structure (serif with sans) and similarity in proportion (comparable x-height and width). Confirm both from the rendered specimens, not from the names.
- Body and UI text need: a regular and a bold at minimum, an italic for editorial text, open apertures, and clear distinctions between `Il1` and `O0`. Check `recommended_use` in the pair row and `weights` / `has_italic` in the full record.
- Two families is the default. A mono for code or data is a third only when the product shows code or tables.

## Licensing

Read `enrichment.license` and `enrichment.foundry` from `get_inspiration(ids, detail="full")`. Then classify each font for the user:

| License says | Tell the user |
|---|---|
| OFL, SIL Open Font License, Apache, or the family is served by Google Fonts | Free for web, apps, and print. Self-host or use a font CDN. |
| A foundry license (commercial, desktop, webfont, app) | Needs a paid license per use (web traffic, app embedding, desktop seats). Link them to the foundry, and offer a free alternative. |
| Missing or unclear | Say it is unverified and ask them to check with the foundry before shipping. |

For every commercial pick, give one free alternative with a similar structure, and verify it exists in the library if the run has room (one `search_inspiration` call in `fonts`), otherwise name it from your own knowledge and say so. If the user's brand record (website-styles `design_system.typography`) lists a `substitute`, that is a good first candidate.

Never embed, upload, or redistribute font files. The tokens reference families by name with a fallback stack.

## Specimens

- `render_specimen(id, text, size)` sets the user's real text in that family. Use the actual brand name, a real headline, or a real sentence from their product.
- Families without local font files (typically Google Fonts families) cannot be rendered and return an error. Use `get_image(id)` to show the library's specimen image for that family instead.
- A rendered specimen is evidence. Describe stroke contrast, width, x-height, and spacing only from it.
