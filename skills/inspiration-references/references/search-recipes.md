# Search recipes

## Contents

1. Pick the category
2. Filter vocabulary
3. Recipes by brief
4. When results are thin or off
5. Result shape

## 1. Pick the category

| The user wants | category | subtype holds |
|---|---|---|
| A section of a website (hero, pricing, footer) | `website-sections` | section type |
| A whole site's visual language, a brand's web style | `website-styles` | (none; use style, mood) |
| App screens, dashboards, components | `ui-product` | asset type |
| Pitch, report, or talk slides | `slide-decks` | slide role |
| Brand guideline pages | `brand-guidelines` | page role (same values as slide role) |
| Logos, identity systems, packaging | `branding` | asset type |
| Social share cards | `og-images` | composition |
| Email designs | `emails` | email type |
| Posters, spreads, magazines | `editorial-print` | asset type |
| Charts, infographics, dashboards as visuals | `data-visualization` | asset type |
| Illustration, graphics, photography, mockups, motion | `illustration`, `graphics`, `photography`, `mockups`, `motion` | asset type |
| Typefaces | `fonts` | classification |
| Color schemes | `color-palettes` | (temperature, harmony, hue families are in `tags`) |

No category: the search spans everything, which suits "anything with oversized serif type".

## 2. Filter vocabulary

These are the library's controlled values. `list_facets(category=...)` returns the most common ones with counts; use it when you can, since some values are rare in some categories.

**section_type** (website-sections): hero, navbar, header, footer, features, feature-detail, pricing, pricing-table, testimonials, logos, stats, cta, faq, team, about, contact, newsletter, blog-list, gallery, portfolio, process, comparison, integrations, value-proposition, mission-statement, book-a-demo, resources, careers, divider, bento, banner, product-showcase, dashboard-preview

**slide_role** (slide-decks, brand-guidelines): cover, agenda, contents, section, about, vision, executive-summary, problem, solution, value-proposition, differentiation, how-it-works, product-overview, services, benefits, framework, methodology, business-model, market-size, competition, target-customer, traction, roadmap, goals, why-now, team, bio, partners, testimonial, quote, case-study, metrics, data-chart, table, financials, pricing, comparison, process, diagram, timeline, map, product-shot, screenshot, mockup, photo, logo-wall, logo-usage, brand-elements, color-palette, typography, iconography, tone-of-voice, motion, layout, contact, closing, thank-you, appendix, the-ask

**asset_type** (visual categories): logo, wordmark, identity-system, poster, editorial-spread, illustration, icon, line-art, mockup, ui-screen, dashboard, infographic, chart, data-viz, motion-still, packaging, type-specimen, photograph, 3d-render, abstract-graphic, collage, pattern

**composition** (og-images): centered, left-aligned, right-aligned, split, full-bleed, stacked, asymmetric, grid

**email_type** (emails): welcome, newsletter, promotional, transactional, onboarding, abandoned-cart, announcement, event, re-engagement

**font classification** (fonts): sans, serif, slab, mono, script, display, handwritten

**theme**: dark, light

**style**: minimal, swiss, editorial, corporate-clean, brutalist, neo-brutalist, glassmorphism, gradient-heavy, dark-mode, light-mode, monochrome, boxed, technical, playful, luxury, retro, y2k, organic, 3d-render, illustrated, photographic, data-dense, maximalist, geometric, abstract, flat, infographic, line-art, architectural, cinematic, typographic, surreal, experimental

**color**: dark, light, high-contrast, muted, pastel, vibrant, neon, earthy, warm, cool, monochrome, duotone, gradient, neutral

**typography**: sans-serif, serif, monospace, display, oversized, condensed, all-caps, mixed-serif-sans, handwritten, italic, outlined, none

**mood**: professional, trustworthy, friendly, bold, energetic, calm, elegant, technical, warm, premium, fun, playful, artistic, sophisticated, dramatic, dynamic, nostalgic, contemplative, confident

**layout**: centered, split-left-image, split-right-image, full-bleed, grid-2col, grid-3col, grid-4col, masonry, bento, carousel, stacked, asymmetric, overlapping, sticky-sidebar, list, tabbed

**components**: button-primary, button-secondary, text-input, search, form, card, pricing-card, tabs, accordion, avatar, badge, nav-menu, dropdown, breadcrumb, video, image, icon, illustration, chart, diagram, table, stat-counter, quote, logo, rating, toggle, slider, modal, progress, timeline, map

**industry**: saas, b2b, fintech, crypto, ai, ecommerce, retail, marketplace, agency, portfolio, healthcare, education, real-estate, travel, food, fitness, media, nonprofit, developer-tool, consumer-app, hardware, legal, analytics, security, marketing, payments, data, productivity, design, fashion, technology, architecture, automotive, consulting, hospitality, energy, publishing, entertainment, beauty, music, sustainability, logistics

`tags` is open vocabulary (very wide). Put tag-like words in `query` instead of `filters` unless `list_facets(fields=["tags"])` confirms the value.

## 3. Recipes by brief

| Brief | Call |
|---|---|
| "Dark SaaS pricing with a highlighted tier" | `category="website-sections", query="pricing highlighted middle tier", filters={"subtype": ["pricing", "pricing-table"], "theme": ["dark"]}` |
| "Minimal heroes with oversized type" | `category="website-sections", query="minimal hero oversized headline", filters={"subtype": ["hero"], "typography": ["oversized"]}` |
| "Good traction slides" | `category="slide-decks", query="traction growth chart slide", filters={"subtype": ["traction", "metrics"]}` |
| "Fintech onboarding screens" | `category="ui-product", query="fintech onboarding flow mobile", filters={"industry": ["fintech"]}` |
| "Playful logos for a kids brand" | `category="branding", query="playful friendly logo children", filters={"subtype": ["logo", "wordmark"]}` |
| "OG images with product screenshots" | `category="og-images", query="product screenshot social card", filters={"elements": ["product-screenshot"]}` |
| "Welcome emails that feel premium" | `category="emails", query="premium welcome email", filters={"subtype": ["welcome"]}` |
| "Editorial posters with big serif" | `category="editorial-print", query="poster large serif headline", filters={"typography": ["serif"]}` |
| "Warm earthy palettes" | `category="color-palettes", query="warm earthy natural palette", verbose=true` (verbose rows include `palette` hexes) |
| "A whole site that feels like a luxury brand" | `category="website-styles", query="luxury minimal serif", filters={"mood": ["premium"]}` |
| "Sections that would fit Acme's look" | `category="website-sections", query="<section>", brand="<website-styles slug>"` |

## 4. When results are thin or off

- **Zero results:** use one of the returned `suggestions`, or drop the most specific filter. Say what you relaxed.
- **Results ignore a key constraint:** move the constraint from `query` into `filters` (or the other way round if the filter value is not real).
- **All results look alike:** `diversify` is on by default; widen the query or drop a style filter rather than turning diversify off. Turn it off only when the user wants variants of one look.
- **Off-topic results:** the query is probably too abstract ("modern"). Use concrete visual words: layout, type, color, components.
- **Wrong scale:** a "landing page" request usually wants several `website-sections` searches (hero, features, pricing) or one `website-styles` search for the whole-page language.

## 5. Result shape

```json
{
  "returned": 6,
  "has_more": true,
  "results": [
    {"id": "website-sections/readme-main-hero-design", "title": "...", "category": "website-sections",
     "subtype": "hero", "img_width": 1440, "img_height": 900,
     "image_url": "https://images.vasa.works/...", "score": 0.97, "why": "dark, minimal, hero"}
  ],
  "total_estimate": 240,
  "best_match_id": "website-sections/readme-main-hero-design",
  "next": "If the user asks to save, use save_to_board(title=..., ids=[...])."
}
```

- `why` names the matched facets; it is a ranking hint, not a description of the image.
- `verbose=true` adds the full facet arrays (`style`, `tags`, `industry`, `palette` and so on) to each row.
- `similar_items` rows look the same with `similar_score`.
- `get_image` with a list returns a manifest (`order`, `errors`) followed by the images in that order. Default size is 1024px for a batch; `max_px` overrides.
