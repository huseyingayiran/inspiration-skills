---
name: inspiration-brand-kit
description: Builds a starter brand kit (color ramps, semantic color roles with checked WCAG contrast, a font pairing with rendered specimens, on-brand layout references, and ready-to-use design tokens as CSS custom properties, Tailwind theme and JSON) from a hex color, a brand name, a few adjectives, or an existing site's colors, using the Inspiration library by VASA.Works. Use this skill whenever the user asks for a brand kit, a color palette for their brand, design tokens from a color, a type system, a font pairing, what fonts go with a typeface, a style guide starter, brand colors that pass contrast, or wants a palette or tokens that feel like a named brand, even if they only ask for one piece (just a palette, just fonts) or never say "brand kit".
---

# Inspiration Brand Kit

Turn a seed (hex, brand name, adjectives, or an existing site) into a small, usable brand system: palette, type, references, and tokens a codebase can import. Every value in the kit comes from a tool result or from your own reasoning that you state as such. Nothing is invented and attributed to the library.

Tools are named here by bare name (`generate_palette`). In your client they carry a server prefix such as `mcp__plugin_inspiration_inspiration__` (Claude Code plugin install), `mcp__inspiration__`, or a connector name.

## 1. Check setup

Look for a tool named `search_inspiration` under any prefix. If the host lists tools as deferred, loading it through the host's tool search counts as available. If it is missing, read `references/setup.md`, give the user the one step for their client, and stop. If the user wants to continue without it, say plainly that the kit uses no library data, build palette and type from your own knowledge, and never invent item ids or references.

## 2. Scope the ask

Match the output to the request. Do not inflate a small question into a full kit.

| The user asks for | Do | Write files? |
|---|---|---|
| Full kit, tokens, style guide starter | Steps 3 to 9 | Yes |
| Just a palette, or tokens from a color | Steps 3, 4, 6, 8 (colors only) | Yes, tokens only |
| Just fonts, "what goes with X", type system | Step 5, short recommendation with specimen | No, unless asked |
| "On-brand like <brand>" | Step 3 brand path, then what they asked for | Per the above |

If the request is ambiguous, build the smaller thing and offer the rest in one line.

## 3. Read the input

- **Hex color.** Validate it (`#RGB` or `#RRGGBB`). This is the primary seed.
- **Brand name.** Find it in the library: `search_inspiration(query="<brand>", category="website-styles", limit=3)`, pick the matching id (for example `website-styles/elevenlabs`), then `get_inspiration(id)`. The standard record carries `palette`, `style`, `mood`, `theme`, and a slimmed `design_system` with `colors` and `typography` (family, weight, role, substitute). If nothing matches, say so and ask for a hex or adjectives.
  - If the user owns that brand, use its values directly.
  - If it is someone else's brand used as a direction, borrow the system (contrast level, temperature, saturation, type classification, radius, density) and choose your own hue and typefaces. Never ship a third party's exact palette, logo, or licensed typeface as the user's identity.
- **Adjectives only** ("calm, premium, fintech"). Search curated palettes: `search_inspiration(query="calm premium fintech", category="color-palettes", limit=6, verbose=true)`. Verbose rows include `palette` hexes. Show 2 or 3 candidates as hex lists, pick a seed with the user (or pick one yourself and say why), then continue with a hex. If the verbose search errors, retry once without `verbose` and seed from the user's adjectives with your own hex choice, stated as yours.
- **Existing site.** If you can read its CSS or the user pastes colors, extract the distinct brand colors (custom properties first, then the most used non-gray colors). Run `analyze_palette(hexes)` on them before changing anything, and keep what already works.

Drop malformed hexes before any palette call (library palettes occasionally contain a short value like `#1e1e1`).

## 4. Palette

Seed hex in hand: `generate_palette(color="<hex>", mode="clone", find_similar=3)`.

- `mode="perceptual"` (OKLab) gives evener lightness steps; prefer it when the seed is very light, very dark, or highly saturated.
- `neutral_tint_strength` 0.05 to 0.15 warms or cools the grays toward the brand; 0 gives pure gray. Use a tint when the mood is warm, organic, or premium.
- If the call errors and `find_similar` was above 0, retry once with `find_similar=0`. The ramp does not depend on the catalog.

The result gives `ramp[7]` and `neutrals[7]` (Lightest, Lighter, Light, Main, Dark, Darker, Darkest), `contrast` over the brand ramp, and `exports.css` / `exports.tailwind` / `exports.json`. Full shapes are in `references/tool-shapes.md`.

Then define semantic roles yourself: background, surface, border, text, text-muted, primary, on-primary, accent (optional, one only), plus success / warning / danger if the product needs states. Pick an accent by reasoning about harmony (complementary or split) and state that it is your choice, not a library value. Show `similar_palettes` only if they came back, as "curated palettes near this one".

## 5. Type

1. Search for a display or headline face that fits the mood:
   `search_inspiration(category="fonts", query="<mood words> <use>", filters={"subtype": ["sans"], "mood": ["confident"]}, limit=6)`.
   Font `subtype` is the classification: `sans`, `serif`, `slab`, `mono`, `script`, `display`, `handwritten`. Use one or two filters at most; zero results come back with `suggestions` to retry.
2. Pair it: `suggest_pairing(id="<headline font id>", limit=6)`. Each pair has `pairing_score` and `recommended_use`. Only use a pair as body or UI text when `recommended_use` supports it (the tool says so in its `usage_note`).
3. Check licensing and weights in one call: `get_inspiration(["<headline id>", "<body id>"], detail="full")`. The `enrichment` block has `license`, `foundry`, `weights`, `has_italic`, `is_variable`, `recommended_use`. See `references/type-and-licensing.md`.
4. Preview with the user's real words: `render_specimen(id, text="<their brand name or actual headline>", size=72)`. It returns a base64 PNG (`data`, `data_uri`). Use real copy, not lorem ipsum. If the user gave no name or copy, use one plain sentence their product would plausibly say (for example a fintech: "Move money with confidence") and call it a placeholder. A second render for a body sentence at `size=24` is optional.
   - `render_specimen` errors for families with no local font files (typically Google Fonts families). Then `get_image(font id)` shows the library's own specimen instead.
   - Describe only what the rendered image shows (contrast, x-height, width, terminals). Never describe a typeface from its name alone.

If the fonts search still errors after one retry with fewer filters, the later type steps have no id to work with: never guess a font id. Pick the pair from your own knowledge, label it "not from the library; license unverified", give the license as you understand it and tell the user to confirm it with the foundry, skip specimens, and do not describe letterforms you have not seen. Offer to re-run the type step later.

For a fonts-only question, stop here: give the pair, one line on why, the specimen, and the license note.

## 6. Check contrast

Run `analyze_palette` once on the final semantic set (background, surface, text, text-muted, primary, on-primary, accent). Its `contrast.aa_pairs` lists passing pairs at 4.5:1 or above and `aaa_pairs` at 7:1 or above, both capped to the highest-ratio few (compare with `aa_count` / `aaa_count`).

- Body text on background and on surface must reach 4.5:1. `aa_pairs` is capped to the top few pairs, so compute any pair it does not list with the WCAG 2.1 formula locally (no call needed). If a pair fails, darken or lighten along the ramp and re-check.
- Text on primary buttons needs 4.5:1; large text (24px, or 18.66px bold) and UI borders or icons need 3:1.
- Treat the tool's `roles` labels as hints only. You assign roles.

Record each checked pair and its ratio in the kit.

## 7. On-brand references

One search, one image call:

```
search_inspiration(
  query="<industry> <page or section the user is building>",
  category="website-sections",
  brand={"palette": [<semantic hexes>], "mood": [...], "style": [...],
         "typography": [...], "industry": [...], "theme": "light"},
  limit=6)
get_image([up to 6 ids])
```

If the search errors with `brand` set, retry once without it: put color names (not hexes, e.g. "royal blue, navy, white") and mood words into `query`, and keep `industry` as a filter.

**If `get_image` fails,** view each result's `image_url` instead (public, no metered call). Download each with curl into `.inspiration-out/refs/` (`mkdir -p .inspiration-out/refs`, then `curl -sL -o .inspiration-out/refs/<n>.webp <image_url>`; add `.inspiration-out/` to the project's `.gitignore` if one exists). If the viewer cannot read webp, convert to PNG or JPEG. Downscale to about 1400px wide and crop very tall captures (some are 10000+ px) to the top portion, for example `magick <n>.webp -resize 1400x -crop 1400x2400+0+0 +repage <n>.png` (`convert` on ImageMagick 6). Then open the file with the host's image-capable file reader. A web fetch tool that returns a text summary does not count as viewing. If nothing can display an image, do not describe it.

`brand` can also be a website-styles slug (`brand="elevenlabs"`) when the direction is a named brand. Use `ui-product` for app work and `branding` for identity work. For each reference, write one line on what it visibly does that the kit should learn from (type scale, color proportion, density). If a result only partly fits, say which part. Never describe an image you did not fetch.

## 8. Write the kit

Write into `.inspiration/` at the project root (create it; other Inspiration skills read these files). If files already exist, read them and update in place rather than overwrite blindly.

- `.inspiration/brand-kit.md`: the human guide.
- `.inspiration/tokens.css`: CSS custom properties, ramp plus semantic aliases.
- Optional, when the project uses them: Tailwind theme (`@theme` block for v4, `theme.extend` for v3) and `.inspiration/tokens.json` (design tokens format).
- Optional: decode specimen PNGs to `.inspiration/specimens/<name>.png` and link them from the kit.

Templates, naming, and the type scale are in `references/kit-format.md`. Follow them so every kit has the same structure.

## 9. Offer a board

End with one line offering to save the references to a board. Only call `save_to_board(title="<brand> brand kit", ids=[...])` after the user says yes. It returns the board URL; share it.

## Budget

Free accounts have 50 metered calls per UTC month. A full kit should take about 8:

| Step | Calls |
|---|---|
| generate_palette | 1 |
| search fonts, suggest_pairing, get_inspiration (licenses) | 3 |
| render_specimen | 1 (2 with a body sample) |
| analyze_palette on the final set | 1 |
| reference search, batched get_image | 2 |

A named brand adds about 2 (search plus get_inspiration). `list_facets` and `kit_target_for` are unmetered. Batch: `get_inspiration` takes a list, `get_image` takes up to 6 ids.

If any result contains `"status": "quota_exhausted"`, stop metered calls, tell the user (include the `resets` date), link https://inspiration.vasa.works/pricing, and finish the kit from what you already have, marking unchecked parts as unchecked.

## Errors

Errors look like `{"error": "<code>", "message": "..."}`; branch on the code. Palette tools return `{"error": "<prose>"}` on bad input: fix the input once, then move on. `not_found` means a wrong id: re-search, never guess an id. `subscription_required` or `invalid_api_key`: point to `references/setup.md`. If `list_facets` errors, keep using the filter values given in this skill (font `subtype` above, moods in `references/type-and-licensing.md`); drop a filter only if a search returns zero results. More in `references/tool-shapes.md`.

Server errors may arrive as plain tool errors (for example "no such table") rather than `{"error": code}`. Retry a failed call once with lighter arguments first (drop `verbose`, `brand`, and extra filters). If the same server error hits two different tools, treat the server as degraded: skip the remaining optional database-backed calls (`get_inspiration`, `similar_items`, `list_facets`, `suggest_pairing`, `render_specimen`, `brand` searches), keep plain `search_inspiration` and the palette tools, view images through the `image_url` fallback (step 7), and say so in your reply and in the kit. Errored calls still count toward the budget.

## Rules

- **Fidelity.** Describe only what is visible in images you fetched. Titles and tags are not evidence of how something looks.
- **Principles, not pixels.** Learn from references; never lift logos, copy, images, or licensed typefaces into the user's work.
- **Name the library only.** Call it the Inspiration library or Inspiration by VASA.Works. Do not speculate about where items came from. Never link a third-party site as an item's origin. Font foundry or license pages, the user's own bookmark post links, and board URLs are fine.
- **No silent writes to boards.** Searching or viewing does not authorize a board write.
