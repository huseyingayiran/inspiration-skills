# Critique rubric and look-and-fix loop

Use this after every render. Judge the screenshots against the specimen sheet and direction, then verify your observations with the browser's inspection tools.

## The loop

1. Open the local preview or HTML file with the agent's browser or the project's existing browser tools. Use a 1440 x 900 desktop viewport and a 390 x 844 phone viewport with touch emulation when available. Add a 768 px tablet check if the layout needs it.
2. At each width, scroll through once to load lazy images, return to the top and let fonts and animations settle. Capture the full page. If the tool can only capture one screen, take overlapping views. Inspect the first screen and then the rest of the page.
3. Use the checks below. In `.inspiration-out/round-<n>/report.json`, record the preview target, actual viewport sizes, screenshot paths where available, measurements and issues by width. Include the affected element for each issue and any relevant console errors. Mark unavailable checks as unchecked. A screenshot alone cannot confirm a rendered font, alt text or an exact contrast ratio.
4. Score the rubric and write the scores and up to 3 concrete issues in `.inspiration/direction.md` under "Round <n>". If you cannot save files, include the findings in the hand-off.
5. Fix the most visible issues first and verify the affected elements at both widths. Stop when all lines score 2, after 3 rounds, or when a round changes nothing material. Report remaining issues.

If there is no browser, review the source against the rubric and label the review as code-only. State which visual checks you skipped. Do not install tools as part of this review.

## Rubric

Score 2 = clearly right, 1 = acceptable but weak, 0 = wrong or missing.

| # | Line | 2 looks like | Browser check |
|---|---|---|---|
| 1 | **Hierarchy** | Within 3 seconds of the first screen you know what it is, who it is for, and the one action. One dominant element per section. | Count the `h1` elements and check heading order and computed sizes. |
| 2 | **Type** | The intended families render. Desktop display type is at least 2.5x body size. Lines of body text run 45 to 75 characters. | Compare rendered fonts with the declared stack on headings, paragraphs and controls. Check font loading, size, tracking and actual line lengths. |
| 3 | **Rhythm and spacing** | Section spacing follows the scale in the direction. Related things are close, unrelated things are far. Edges align to the grid. | Measure gutters, gaps and the widest text block against the grid. |
| 4 | **Color** | Palette roles match the direction. The accent is rare enough to mean something. | Compare computed text and background colors with the palette. |
| 5 | **Imagery** | Visuals are real or clearly placeholder, cropped with intent, consistent in treatment. No stock clichés. | Check for broken images and inspect crops at both widths. |
| 6 | **Signature detail** | The detail appears on the first or second screen and recurs elsewhere. | Locate both appearances in the screenshots. |
| 7 | **Reference fidelity** | Each section reflects the principle its specimen gave. | Compare each section with its specimen's "takes" and "leaves" lists. |
| 8 | **Distinctiveness** | None of the anti-goals appear. | Use the checklist below. |
| 9 | **Responsive** | At 390 the layout reflows, the headline fits, tap targets are at least 44px and there is no sideways scroll. | Check the viewport meta tag. Compare document scroll width with viewport width and locate elements that cross the edges. |
| 10 | **Accessibility** | Text contrast meets WCAG AA (4.5:1, 3:1 for large text). Meaningful images have alt text. Focus is visible. Motion respects reduced-motion. | Measure contrast against the rendered background, inspect image alternatives, tab through controls and test reduced motion. |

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
- If a fallback font rendered, check the font loading path and the `font-family` name, then re-render.
- Low contrast: darken text or lighten ground within the palette; do not add a new color.
- For overflow at 390, inspect fixed widths, long words in display headlines, wide tables and images. Try `overflow-wrap: anywhere` or a smaller clamp minimum for long words.
- Measure too long: cap paragraphs with `max-width: 65ch`.
- Generic: return to the signature detail and make it bigger, earlier, or repeated once more.
