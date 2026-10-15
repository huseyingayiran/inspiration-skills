# Critique rubric and look-and-fix loop

Use this after every render. Judge the screenshots first, then confirm with `report.json`. Compare against the specimen sheet and the direction, not against your memory of "good design".

## The loop

1. Render with the inspector (from this skill's folder):
   `node <skill-folder>/scripts/inspect.mjs <url-or-html-path> --out .inspiration-out/round-<n>`
   Optional: `--widths 1440,768,390` to add tablet, `--wait 1200` for intro animations.
   For a dev server, pass the URL (`http://localhost:3000`). For a static build, pass the HTML file or folder.
2. Open `page-1440.png` and `page-390.png` and look at them as a visitor would: first screen, then the scroll.
3. Read `report.json` for facts the eye misses (fonts that fell back, contrast, overflow, missing alt).
4. Score every rubric line 0, 1 or 2. Write the scores and the 3 biggest problems into `.inspiration/direction.md` under "Round <n>".
5. Fix the 3 problems, most visible first. Prefer one structural fix over many small tweaks.
6. Re-render. Stop when all lines score 2, after 3 rounds, or when a round changes nothing material. Report what still fails.

If Playwright is missing, the inspector prints the fix: `npx -y -p playwright-core@1.63.0 node <skill-folder>/scripts/inspect.mjs <target>` (no install) or `npm i -D playwright-core`. It uses installed Chrome, Playwright's Chromium, or `INSPECT_CHROME=/path/to/chrome`. A host browser or screenshot tool is an acceptable substitute.

## Rubric

Score 2 = clearly right, 1 = acceptable but weak, 0 = wrong or missing.

| # | Line | 2 looks like | Check in report.json |
|---|---|---|---|
| 1 | **Hierarchy** | Within 3 seconds of the first screen you know what it is, who it is for, and the one action. One dominant element per section. | `headings`: one `h1`, sizes descend h1 > h2 > h3 |
| 2 | **Type** | The families in the direction actually render. The scale has real contrast (display at least 2.5x body on desktop). Measure 45 to 75 characters. Tracking and case are deliberate. | `fonts` (first family matches the direction, no silent fallback), `loadedFontFaces`, `widestMeasure.charsPerLine` |
| 3 | **Rhythm and spacing** | Section spacing follows the scale in the direction. Related things are close, unrelated things are far. Edges align to the grid. | `maxTextBlockWidth` within the max content width |
| 4 | **Color** | Palette roles match the direction; the accent is rare enough to mean something. Few stray colors. | `textColors` and `backgrounds`: top entries are the palette, no unexplained extras |
| 5 | **Imagery** | Visuals are real or clearly placeholder, cropped with intent, consistent in treatment. No stock clichés. | `images.broken` empty |
| 6 | **Signature detail** | The one move from the direction is present, visible on the first or second screen, and carried through at least one more place. | none |
| 7 | **Reference fidelity** | Each section shows the principle its specimen gave ("takes"), and nothing from its "leaves" list. | none |
| 8 | **Distinctiveness** | It would not be mistaken for a default template. None of the anti-goals appear. | none |
| 9 | **Responsive** | At 390 the page reflows instead of shrinking; headline still dominant but not clipped; tap targets at least 44px; no sideways scroll. | `horizontalOverflow.overflows` false at every width, `offenders` empty |
| 10 | **Accessibility** | Text contrast meets WCAG AA (4.5:1, 3:1 for large text). Meaningful images have alt text. Focus is visible. Motion respects reduced-motion. | `lowContrast` empty, `images.missingAltCount` 0 |

## The generic look (anti-goal checklist)

Score line 8 at 0 if three or more of these appear without a reason from the brief or a specimen:

- Centered hero with a two-line sans headline, a gray subhead and two buttons side by side.
- Purple or blue-to-pink gradient blobs, glows or mesh backgrounds as the main idea.
- A row of three identical cards with an icon, a bold title and two lines of text.
- Everything in one sans family at three sizes, with no display moment.
- Every section the same height, centered, on the same background.
- Rounded corners, soft shadow and glassmorphism on every surface.
- Floating 3D device mockups standing in for the product.
- Emoji or generic icons as the only imagery.
- Testimonials, logos or stats that were invented.

## Comparing to references

For each section, put its screenshot region next to the specimen it cites (re-open the specimen image if needed):

- Is the borrowed principle visible? If the specimen gave "scale contrast between serif display and small sans", measure it: is the display size really large enough?
- Did anything from "leaves" sneak in (same layout, same color, same copy pattern)? Remove it.
- Does the section still fit this page's rhythm, or does it look pasted from another site? Re-set it in the page's tokens.

## Common fixes

- Weak hierarchy: cut competing elements before enlarging the main one.
- Font fell back (report shows a system family first): fix the font loading path or the `font-family` name, then re-render.
- Low contrast: darken text or lighten ground within the palette; do not add a new color.
- Overflow at 390: find the offender in `horizontalOverflow.offenders`; usually a fixed width, a long word in a display headline (`overflow-wrap: anywhere` or a smaller clamp minimum), or a wide table or image.
- Measure too long: cap paragraphs with `max-width: 65ch`.
- Generic: return to the signature detail and make it bigger, earlier, or repeated once more.
