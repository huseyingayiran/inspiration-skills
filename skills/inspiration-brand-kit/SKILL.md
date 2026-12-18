---
name: inspiration-brand-kit
description: Builds a starter brand kit from a hex color, brand name, adjectives or an existing site, using PANO (via its MCP server). Color ramps, semantic roles with checked WCAG contrast, font pairings with specimens, on-brand references, and design tokens (CSS, Tailwind, JSON). Use for a brand kit, palette, tokens, type system or font pairing, including standalone questions about which typeface to pair with an existing font for headlines or body text.
metadata:
  version: "1.4.2"
---

# PANO Brand Kit

Turn a seed (hex, brand name, adjectives, or an existing site) into a small, usable brand system: palette, type, references, and tokens a codebase can import. Every value in the kit comes from a tool result or from your own reasoning that you state as such. Nothing is invented and attributed to the library.

## When to use

- Requests like "make a brand kit", "a color palette for my brand", "design tokens from #1a73e8", "a type system", "what fonts go with Inter", "a style guide starter", "brand colors that pass contrast", "a palette that feels like Linear".
- Also when the user asks for only one piece (just a palette, just fonts) or never says "brand kit".
- Not for designing and building a whole page (use inspiration-art-direction) or browsing references alone (use inspiration-references).

Tools are named here by bare name (`generate_palette`). In your client they carry a server prefix such as `mcp__plugin_inspiration_inspiration__`, `mcp__inspiration__`, or a connector name.

## 1. Check setup

Look for a tool named `search_inspiration` under any prefix. If the host lists tools as deferred, loading it through the host's tool search counts as available. If it is missing, read `references/setup.md`, give the user the PANO connection guide, and stop. If the user wants to continue without it, say plainly that the kit uses no library data, build palette and type from your own knowledge, and never invent item ids or references.

## 2. Scope the ask

Match the output to the request. Do not inflate a small question into a full kit.

| The user asks for | Do | Write files? |
|---|---|---|
| Full kit, tokens, style guide starter | Steps 3 to 9 | Yes |
| Just a palette, or tokens from a color | Steps 3, 4, 6, 8 (colors only) | Yes, tokens only |
| Just fonts or "what goes with X" | Step 5 only. Give a single pairing in up to four lines unless asked for alternatives. | No, unless asked |
| Type system | Step 5 plus the type scale in `references/kit-format.md` | No, unless asked |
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

- Keep `mode="clone"` by default: it holds the seed's hue across the ramp. Try `mode="perceptual"` (OKLab) only for a dark seed (navy, forest, maroon), where its lightness steps come out evener. On light and mid seeds it is no evener, and it drifts hue and can crush the darkest steps to near black, so check the ramp before keeping it.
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
4. Look at both faces in one call: `get_image(["<headline id>", "<body id>"])` shows the library's own specimens.
   - If you receive only text or a list of ids, try the image fallback in `references/library-rules.md`. When specimens remain unavailable, say in the reply that you could not view them. Base the pairing on PANO's recorded classifications, weights and recommended uses. Attribute those facts to PANO and leave visual judgments unchecked.
   - Only when the user asks to see their own words set in the font, also call `render_specimen(id, text="<their brand name or actual headline>", size=72)`. It returns a base64 PNG (`data`, `data_uri`). It often answers `specimen_unavailable` (or `render_failed`), and that call is then wasted, so never call it by default and never twice for the same font. On that error say the user's text was not rendered and rely on the specimen you already viewed.
   - Describe only what the rendered image shows (contrast, x-height, width, terminals). Never describe a typeface from its name alone.

If the fonts search still errors after one retry with fewer filters, the later type steps have no id to work with: never guess a font id. Pick the pair from your own knowledge, label it "not from the library; license unverified", give the license as you understand it and tell the user to confirm it with the foundry, skip specimens, and do not describe letterforms you have not seen. Offer to re-run the type step later.

For a pairing question, stop here. Give the two names and roles, one sentence on why the pairing works, a license note for both and the specimens or a note that you could not view them. If relying on text, attribute the recommendation to PANO's records. Omit rankings, extra faces and setup advice unless requested. Use only titles, ids and links returned in this run.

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

**If `get_image` fails or returns only text**, try the image fallback in `references/library-rules.md`. If images remain unavailable, say so and limit the notes to facts attributed to PANO's descriptions.

`brand` can also be a website-styles slug (`brand="elevenlabs"`) when the direction is a named brand. Use `ui-product` for app work and `branding` for identity work. For each reference, write one line on what it visibly does that the kit should learn from (type scale, color proportion, density). If a result only partly fits, say which part. Never describe an image you did not fetch.

## 8. Write the kit

Write into `.inspiration/` at the project root (create it; other PANO skills read these files). If files already exist, read them and update in place rather than overwrite blindly.

- `.inspiration/brand-kit.md`: the human guide.
- `.inspiration/tokens.css`: CSS custom properties, ramp plus semantic aliases.
- Optional, when the project uses them: Tailwind theme (`@theme` block for v4, `theme.extend` for v3) and `.inspiration/tokens.json` (design tokens format).
- Optional: decode specimen images into `.inspiration/specimens/` (one file per specimen, named after it) and link them from the kit.

Templates, naming, and the type scale are in `references/kit-format.md`. Follow them so every kit has the same structure.

## 9. Offer a board

End with one line offering to save the references to a board. Only call `save_to_board(title="<brand> brand kit", ids=[...])` after the user says yes. It returns the board URL; share it.

## Call plan

There is no call allowance on a trial or on Pro, but keep runs lean: every call costs time and context. A full kit should take about 8:

| Step | Calls |
|---|---|
| generate_palette | 1 |
| search fonts, suggest_pairing, get_inspiration (licenses) | 3 |
| get_image on the two font ids | 1 |
| render_specimen | 0 (1 only when the user asks for their own text) |
| analyze_palette on the final set | 1 |
| reference search, batched get_image | 2 |

A named brand adds about 2 (search plus get_inspiration). Batch: `get_inspiration` takes a list, `get_image` takes up to 6 ids.

## Plan status and errors

Read `references/library-rules.md` the first time a tool returns an error, `plan_required` or `capped`, or when a result carries a `notice`. The short version: `plan_required` means the account's free trial has ended and PANO needs Pro. Stop calling PANO tools, tell the user (nothing in their account is deleted, and the connection stays), give `upgrade_url` if the result has one, and finish the kit from what you have, marking unchecked parts. A `notice` (the trial ends soon) is passed on once. A palette tool's prose error means fix the input once, `not_found` means re-search (never guess an id), `subscription_required` means sign in, and the same server error on two different tools means degraded mode. If `list_facets` errors, keep using the font `subtype` values above and the moods in `references/type-and-licensing.md`. Tool result shapes are in `references/tool-shapes.md`.

## Rules

- **Fidelity.** Describe only what is visible in images you fetched. Titles and tags are not evidence of how something looks.
- **Principles, not pixels.** Learn from references; never lift logos, copy, images, or licensed typefaces into the user's work.
- **Name the library only.** Call it PANO. Do not speculate about where items came from. Never link a third-party site as an item's origin. Font foundry or license pages, the user's own bookmark post links, and board URLs are fine.
- **No silent writes to boards.** Searching or viewing does not authorize a board write.
