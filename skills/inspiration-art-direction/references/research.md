# Research recipes

How to spend about 12 tool calls well. Read the brief and page argument from Step 1 first.

## What the library holds

`category` values and what each is good for in art direction:

| Category | Use it for |
|---|---|
| `website-sections` | Section-level structure: heroes, pricing, features, footers. `subtype` is the section type |
| `website-styles` | Whole-brand web looks; slugs also work as the `brand` re-ranking parameter |
| `ui-product` | App screens, dashboards, product UI |
| `slide-decks` | Decks and single slides (`subtype` is the slide role: cover, problem, traction, ...) |
| `brand-guidelines` | Brand guideline pages: logo usage, color, type, tone |
| `branding` | Identities, logos, packaging, identity systems |
| `fonts` | Type families, with pairing (`suggest_pairing`) and specimens (`render_specimen`) |
| `color-palettes` | Curated palettes; temperature, harmony and hue families live in `tags` |
| `editorial-print` | Magazine spreads, posters, print layout and type texture |
| `illustration`, `graphics`, `photography`, `mockups` | Imagery direction |
| `motion` | Motion stills and animation references |
| `data-visualization` | Charts, dashboards, infographics |
| `og-images` | Social share cards |
| `emails` | Email layouts (`subtype` is the email type) |

## Vocabulary first

Call `list_facets(category="website-sections")` once. It returns the most common values for `subtype`, `style`, `color`, `mood`, `typography`, `layout`, `components` and `industry`. Use those exact strings in `filters`. `tags` is open vocabulary and left out unless you ask for `fields=["tags"]`.

Common values (confirm with `list_facets`, the live list wins):

- **subtype (website-sections):** hero, navbar, features, feature-detail, bento, product-showcase, dashboard-preview, logos, stats, testimonials, process, comparison, integrations, pricing, pricing-table, faq, cta, book-a-demo, newsletter, team, about, careers, blog-list, gallery, portfolio, contact, footer
- **style:** minimal, swiss, editorial, brutalist, neo-brutalist, dark-mode, light-mode, monochrome, technical, playful, luxury, retro, organic, 3d-render, illustrated, photographic, data-dense, maximalist, geometric, typographic, experimental
- **color:** dark, light, high-contrast, muted, pastel, vibrant, neon, earthy, warm, cool, monochrome, duotone, gradient, neutral
- **typography:** sans-serif, serif, monospace, display, oversized, condensed, all-caps, mixed-serif-sans, handwritten, italic
- **mood:** professional, trustworthy, friendly, bold, energetic, calm, elegant, technical, warm, premium, playful, artistic, sophisticated, dramatic, confident
- **layout:** centered, split-left-image, split-right-image, full-bleed, grid-2col, grid-3col, bento, carousel, stacked, asymmetric, overlapping, sticky-sidebar, tabbed

## Query phrasing

- Describe what is visible: structure, type, color, imagery. "Split hero, left serif headline, right product screenshot on warm off-white" beats "modern clean hero".
- One idea per query. Two strong adjectives plus one structural noun is usually enough.
- Use filters for controlled values, the query for everything else.
- Filters are AND across keys and any-of within a key: `{"subtype": ["pricing", "pricing-table"], "theme": ["dark"]}`.
- Over-filtering returns nothing. Start with `subtype` plus at most one other key; add more only if results are too broad.
- `brand="<website-styles slug>"` re-ranks results toward an existing brand. Use it when the user has a brand that matches a library style.
- More without repeats: `exclude_ids=[...]` with ids already seen. Prefer this to paging with `offset`.

## Recipes by page type

Each recipe lists the searches; add `exclude_ids` as you go.

### SaaS or developer-tool landing page

1. Mood: `query="calm technical product site with editorial type"`, no category.
2. Hero: `category="website-sections"`, `filters={"subtype": ["hero"]}`, `query="<mood> hero with product screenshot"`.
3. Proof or features: `filters={"subtype": ["features", "bento", "product-showcase"]}`, `query="feature grid that explains the product with real UI"`.
4. Pricing: `filters={"subtype": ["pricing", "pricing-table"]}`.
5. Texture: `category="fonts"`, `query="<one classification> <two mood words>"` (one idea per query; no "or"), or `category="website-styles"` for a whole-site look. Library fonts are often commercial: use them to judge classification and pairing, then pick an open-licensed family that matches.

### Portfolio or studio site

1. Mood: `query="bold typographic portfolio with large project imagery"`.
2. Hero: `filters={"subtype": ["hero"], "style": ["editorial", "typographic", "experimental"]}`.
3. Work grid: `filters={"subtype": ["portfolio", "gallery"]}`.
4. Texture: `category="editorial-print"`, `query="poster or spread with strong grid and oversized type"`.

### Ecommerce or consumer brand

1. Mood: `query="warm photographic product brand"`, plus `category="branding"` for packaging and identity.
2. Hero: `filters={"subtype": ["hero"], "industry": ["ecommerce", "retail", "fashion", "food", "beauty"]}`.
3. Product: `filters={"subtype": ["product-showcase", "gallery"]}`.
4. Texture: `category="photography"` or `category="color-palettes"`.

### Editorial, publication or content site

1. Mood: `category="editorial-print"`, `query="magazine spread with dense grid and serif headlines"`.
2. Hero or index: `filters={"subtype": ["hero", "blog-list"], "style": ["editorial"]}`.
3. Article detail: `query="long-form article layout with pull quotes"`.
4. Texture: `category="fonts"`, `query="text serif for long reading"`.

### App UI or dashboard

1. Mood: `category="ui-product"`, `query="<mood> dashboard with clear hierarchy"`.
2. Key screen: `category="ui-product"`, `query="<screen type, e.g. settings, onboarding, table view>"`.
3. Data: `category="data-visualization"`, `query="<chart type> with restrained color"`.
4. Texture: `category="website-styles"` for the brand look around the product.

### Slide deck

1. Mood: `category="slide-decks"`, `query="<deck type, e.g. pitch> deck with <mood> type"`.
2. Key slides: `category="slide-decks"`, `filters={"subtype": ["cover", "problem", "traction", "data-chart"]}`.
3. Texture: `category="brand-guidelines"` or `category="editorial-print"`.

## Widen and drift

Optional. After the first `get_image` batch, pick the strongest candidate you have actually seen and call `similar_items(id, limit=12)`. It returns palette and facet neighbors, often from other categories. Use it to find one reference the text searches would not reach, and put its best picks in the second image batch. One call is enough; skip it if the first batch already has range.

## Call table

A trial or Pro account has no call allowance. The default plan keeps a run fast and its context small; widen it only when the user asks for a broader search.

| Step | Default | Wider (on request) |
|---|---|---|
| `list_facets` | 1 | 1 to 2 |
| Mood searches | 1 to 2 | 2 to 3 |
| Section searches | 2 to 3 | 3 to 5 |
| Cross-category search | 1 | 1 to 2 |
| `similar_items` (optional) | 0 to 1 | 1 to 2 |
| `get_image` (6 ids each) | 2 | 2 to 3 |
| `get_inspiration` (list of ids) | 1 | 1 |
| Palette tools | 0 to 1 | 1 |
| **Total (without `list_facets`)** | **7 to 11, about 12 with one retry** | **about 20** |

Tell the user roughly how many calls the run used.

## Plan status and errors

See `library-rules.md`: `plan_required`, `notice`, `capped`, zero results, error codes, degraded mode and the image fallback. If `list_facets` errors, keep using the common values above (especially `subtype`) in `filters`.
