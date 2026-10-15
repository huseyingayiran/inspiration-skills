# Kit format

Every kit uses the same files, names, and section order so other skills (and people) can rely on it.

## Contents

1. Files
2. Token naming
3. `brand-kit.md` template
4. `tokens.css` template
5. Tailwind snippets
6. `tokens.json`
7. Type scale and spacing defaults

## 1. Files

```
.inspiration/
  brand-kit.md        human guide (always for a full kit)
  tokens.css          CSS custom properties (always when colors are produced)
  tailwind-theme.css  Tailwind v4 @theme block (only if the project uses Tailwind v4)
  tokens.json         design tokens (only if asked, or the project has a token pipeline)
  specimens/          decoded render_specimen PNGs (optional)
```

Detect Tailwind before writing a snippet: `@import "tailwindcss"` in a CSS file means v4; a `tailwind.config.(js|ts)` means v3. Neither: skip Tailwind and say it is available on request.

## 2. Token naming

- Ramp steps keep the tool's names: `lightest, lighter, light, main, dark, darker, darkest`. They map onto a numeric scale as 50, 100, 300, 500, 700, 900, 950 if the project already uses numbers.
- Ramp groups: `primary`, `neutral`, and `accent` only if you generated a second ramp for it (`generate_palette` on the accent hex, find_similar=0).
- Semantic aliases reference ramp tokens with `var()`, never raw hexes, so a ramp change flows through:

| Alias | Purpose |
|---|---|
| `--color-bg` | page background |
| `--color-surface` | cards, panels |
| `--color-border` | decorative hairlines and dividers (no contrast minimum) |
| `--color-border-strong` | input and control outlines, 3:1 on bg (usually `neutral-main`) |
| `--color-text` | body text |
| `--color-text-muted` | secondary text (still 4.5:1 on bg) |
| `--color-primary` | primary actions, links |
| `--color-on-primary` | text and icons on primary |
| `--color-accent` | one highlight color, used sparingly |
| `--color-success` / `--color-warning` / `--color-danger` | states, only if the product needs them |

- Fonts: `--font-display`, `--font-body`, optional `--font-mono`, each with a fallback stack.
- Sizes: `--text-xs` through `--text-5xl`; `--leading-tight`, `--leading-body`; `--radius-sm|md|lg`; `--space-1` through `--space-12`.

## 3. `brand-kit.md` template

```markdown
# <Brand> brand kit

Seed: <hex or source>. Built with the Inspiration library by VASA.Works on <date>.

## Personality
Three to five adjectives and one sentence on how the kit expresses them.

## Color
| Role | Token | Hex | Notes |
|---|---|---|---|
| Background | --color-bg | #... | |
| Text | --color-text | #... | 14.6:1 on bg (AAA) |
| Primary | --color-primary | #... | |
| On primary | --color-on-primary | #... | 5.2:1 on primary (AA) |
| Accent | --color-accent | #... | my choice: complementary to primary |

Ramps: primary and neutral, 7 steps each (see tokens.css).

### Checked contrast pairs
| Foreground | Background | Ratio | Level | Use |
|---|---|---|---|---|

### Usage rules
- Proportion, for example: neutrals about 80 percent, primary 15, accent 5.
- Primary is for actions and links only; never for long text.
- Do not place text-muted on surface below 4.5:1.
- Dark mode: only if produced; list the swapped aliases.

## Type
| Role | Family | Weights | License | Free alternative |
|---|---|---|---|---|
| Display | | | | |
| Body | | | | |

Scale: <ratio> from <base>px. Headline tracking, line heights, max line length.
Specimens: specimens/<file>.png (rendered with the brand's real copy).

## References
| Id | What it shows that this kit borrows |
|---|---|
| website-sections/... | |

Board: <URL, only if the user asked to save>.

## Do and avoid
- Do: ...
- Avoid: ...
```

Keep it short. Omit any section you did not produce rather than filling it with placeholders.

## 4. `tokens.css` template

Start from `exports.css` of `generate_palette`, then add the semantic layer.

```css
:root {
  /* Ramps (from generate_palette) */
  --color-primary-lightest: #EAEEFB;
  --color-primary-lighter: #D6DDF7;
  --color-primary-light: #7088E5;
  --color-primary-main: #3455DB;
  --color-primary-dark: #2944AF;
  --color-primary-darker: #142257;
  --color-primary-darkest: #0F1941;
  --color-neutral-lightest: #F2F2F2;
  /* ... */

  /* Base values outside the ramps */
  --color-white: #FFFFFF;
  --color-accent-main: #F59E0B;

  /* Semantic aliases */
  --color-bg: var(--color-white);
  --color-surface: var(--color-neutral-lightest);
  --color-border: var(--color-neutral-lighter);
  --color-border-strong: var(--color-neutral-main);
  --color-text: var(--color-primary-darkest);
  --color-text-muted: var(--color-neutral-dark);
  --color-primary: var(--color-primary-main);
  --color-on-primary: var(--color-white);
  --color-accent: var(--color-accent-main);

  /* Type */
  --font-display: "Display Family", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Body Family", ui-serif, Georgia, serif;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.563rem;
  --text-2xl: 1.953rem;
  --text-3xl: 2.441rem;
  --text-4xl: 3.052rem;
  --text-5xl: 3.815rem;
  --leading-tight: 1.1;
  --leading-body: 1.55;

  /* Shape and space */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
}
```

The hex values above are example output for `#3455DB`; always use the values your own call returned. Write a dark theme only if the user wants one: `[data-theme="dark"] { ... }` reassigning the semantic aliases, with its own contrast check.

## 5. Tailwind snippets

**v4** (`.inspiration/tailwind-theme.css`, imported after `@import "tailwindcss"`): start from `exports.tailwind` (already an `@theme` block) and add `--font-display`, `--font-body`, and the semantic colors as `--color-bg: var(--color-neutral-lightest);` etc. Tailwind then generates `bg-bg`, `text-primary`, `font-display`.

**v3** (`tailwind.config` snippet, shown in the reply, not written over the user's config):

```js
theme: {
  extend: {
    colors: {
      primary: { DEFAULT: "var(--color-primary)", lightest: "var(--color-primary-lightest)" /* ... */ },
      bg: "var(--color-bg)",
      surface: "var(--color-surface)",
      text: "var(--color-text)",
    },
    fontFamily: {
      display: ["var(--font-display)"],
      body: ["var(--font-body)"],
    },
  },
}
```

## 6. `tokens.json`

Use the design tokens community format (`$value`, `$type`) so it imports into token tools:

```json
{
  "color": {
    "primary": {
      "main": { "$value": "#3455DB", "$type": "color" }
    },
    "text": { "$value": "{color.primary.darkest}", "$type": "color" }
  },
  "font": {
    "display": { "$value": ["Display Family", "sans-serif"], "$type": "fontFamily" }
  }
}
```

`exports.json` from `generate_palette` is a flat ramp map; convert it to this shape rather than shipping it raw.

## 7. Type scale and spacing defaults

- Product UI and dashboards: base 16px, ratio 1.2 (minor third). Marketing sites: 1.25. Editorial and expressive brands: 1.333 or 1.414.
- Body line height 1.5 to 1.6; display 1.0 to 1.15 with slight negative tracking on large sans headlines.
- Measure: 60 to 75 characters for body text.
- Spacing on a 4px base. Radius: take the level from references (sharp 0 to 2px, soft 6 to 10px, round 16px plus) and state which reference informed it.
