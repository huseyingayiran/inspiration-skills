# Specimen sheet format

Write the sheet to `.inspiration/references.md` in the user's project. One entry per kept reference, 5 to 8 entries, in page order where possible (mood first, then hero, then sections, then type, palette and texture).

Only include references you actually viewed: with `get_image`, or, if it failed, by downloading the `image_url` and opening the file with an image-capable reader (SKILL.md Step 3). A text summary from a web fetch tool does not count. "Seen" lists facts visible in that image. Titles and tool text can help you name things, but they are not evidence.

## File template

```markdown
# References: <project name>

Brief: <one sentence from Step 1>
Library: Inspiration by VASA.Works (https://inspiration.vasa.works)
Viewed: <n> images, kept <k>. Metered calls so far: <c>.

## 1. <title>
- id: `<category>/<slug>`
- role: mood | hero | <section name> | type | palette | texture
- link: https://inspiration.vasa.works/item/<category>/<slug>
- image: <image_url as returned by search_inspiration>
- seen: <2 to 4 concrete visible facts>
- takes: <the principle you borrow, phrased so it could apply to another subject>
- leaves: <what you deliberately do not use>
- becomes: <what the principle turns into on this page, specifically>

## 2. ...

## Across the set
- common thread: <one line: what the kept references share>
- tension: <one line: where they disagree, and how the direction resolves it>
```

## Field rules

- **id:** exactly as the tools return it (`category/slug`). It is also the path in the item link.
- **role:** one primary role per entry. If two entries share a role, each must give something different.
- **seen:** specific and checkable. "Two-line white serif headline, second word in italic, on deep navy" is good. "Clean modern hero" is not.
- **takes:** a transferable principle, not a feature list. Name the mechanism (scale contrast, one-field CTA, panel edge that hands off to the product).
- **leaves:** always at least one item. Typical entries: the exact layout, the copy, the imagery, the logo or brand marks, the typeface itself if it is licensed, decorative details that do not fit the brief.
- **becomes:** concrete enough to build. Name the section, the element, the size or color role.

## Worked example

```markdown
## 1. ReadMe dark hero with serif headline and docs preview
- id: `website-sections/readme-main-hero-design`
- role: hero
- link: https://inspiration.vasa.works/item/website-sections/readme-main-hero-design
- image: https://images.vasa.works/...webp
- seen: Deep navy hero panel under a slim light navbar. Two-line white serif
  headline with the last word set in italic, a one-line sans subhead, and a
  single rounded email field with an inline blue button. The panel ends in a
  curved bottom edge, and a large screenshot of the docs product rises out of it.
- takes: An editorial serif display face against a strict sans subhead gives a
  technical product a publication-like voice. One input as the only CTA keeps a
  single action. The hero panel's edge hands the scroll over to the product.
- leaves: The navy and blue palette, the centered stacked layout, the dot-grid
  decoration, the email-capture copy, and the product UI itself.
- becomes: Our hero for a field-research app: a warm off-white panel with a
  large serif headline (one italic word for the claim), a sans subhead at 18px,
  and one "Start a project" button. The panel ends in a straight, thick rule
  instead of a curve, and our own map view starts directly under it at full width.
```

Note how the example borrows two mechanisms (serif and sans voice, panel hand-off) and changes everything visible: palette, layout, edge shape, copy and product.

## Across the set (example)

```markdown
## Across the set
- common thread: Large serif display type with quiet sans text, and product
  visuals shown at real size instead of as floating device mockups.
- tension: The pricing reference is dense and boxed while the hero references
  are airy. Resolution: keep the boxed pricing table, but give it the same
  section spacing and type scale as the hero so the page keeps one rhythm.
```
