---
version: alpha
name: skill-scout
description: "The visual language for skill-scout, the search assistant for the skillsmith.tech skill catalog. Graphite on survey paper with one flag of blaze orange: the scout marks the skill that fits. Hierarchy comes from scale and flat grounds, not lines or shadows; a monospaced layer carries anything you can copy. Built so an agent can render matched skills as cards, side-by-side comparisons and step lists that all look like one product."

colors:
  # The idea: a scout marks the find. Graphite pencil on survey paper, and one strip of
  # blaze-orange flagging tape on the skill that fits.
  paper: "#ebedea"           # page behind the results; the catalog field in the hero
  surface: "#ffffff"         # hero ground, cards, table
  sunken: "#e5e8e5"          # chips, table header, inline code, skeletons
  ink: "#1d2125"             # graphite: headings, body, primary button, code panels, footer
  ink-2: "#30363c"           # hover on ink fills, code panel header
  body: "#464d53"            # descriptions, the answer text (7.7:1 on paper)
  mute: "#5d646a"            # captions, metadata, placeholders (5.0:1 on paper)
  # The one accent
  flag: "#ff6a2b"            # blaze orange: the best-match card and its tile in the hero, nothing else large
  flag-deep: "#c4480f"       # orange that passes as text: focus ring, the first step's number (4.9:1 on white)
  flag-soft: "#ffe3d4"       # the recommended column's header in Compare, error notices
  flag-tint: "#fff4ee"       # the recommended column's cells
  flag-muted: "#4a2712"      # secondary text on flag (4.6:1)
  flag-chip: "#ff8a52"       # chips and empty fit bars on flag; component names in the code panel
  # Code
  code-ink: "#eef0f1"        # text on ink
  code-mute: "#aab1b7"       # secondary text on ink (7.5:1)

typography:
  sans: "Inter, ui-sans-serif, system-ui, sans-serif"
  mono: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
  title-lg:   { font: sans, size: 28px, weight: 600, line: 36px, tracking: -0.02em }
  title-md:   { font: sans, size: 20px, weight: 600, line: 28px, tracking: -0.01em }
  title-sm:   { font: sans, size: 16px, weight: 600, line: 24px, tracking: 0 }
  body-md:    { font: sans, size: 15px, weight: 400, line: 24px, tracking: 0 }
  body-sm:    { font: sans, size: 14px, weight: 400, line: 20px, tracking: 0 }
  label:      { font: sans, size: 13px, weight: 500, line: 18px, tracking: 0 }
  caption:    { font: sans, size: 12px, weight: 400, line: 16px, tracking: 0 }
  mono-md:    { font: mono, size: 13px, weight: 400, line: 20px, tracking: 0 }
  mono-sm:    { font: mono, size: 12px, weight: 400, line: 16px, tracking: 0 }

spacing:
  unit: 4px
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px

rounded:
  sm: 6px      # buttons, segmented controls
  md: 8px      # inputs, code blocks, notices, primary button
  lg: 14px     # cards, the table, panels
  pill: 9999px # chips only

shadow: none  # surfaces are told apart by tone

layout:
  max-width: 960px          # results column
  wide-max-width: 1200px    # comparison view
  card-grid: "1 column under 720px, 2 columns from 720px, 3 columns from 1080px"
---

# skill-scout design system

## Overview

skill-scout answers one question: which skill should I use for this task? The screen exists to help a person compare a few skills quickly and copy the right one. So the design stays out of the way. Everything is graphite pencil on paper except the answer to "which one?", which is flagged in blaze orange the way a scout marks a find.

Three rules carry the whole look:

1. **Scale and ground do the structure.** Hierarchy comes from type size and flat grounds: a white hero, a paper page, white cards, graphite code and footer. Not from borders or shadows.
2. **Orange means "found".** Blaze orange is the scout's flagging tape: it fills the best-match card and its tile in the hero, and darkens for focus and the first step. Nothing else is orange.
3. **Mono means "you can copy this".** Skill names in technical contexts, repo paths, file names, install commands and token/cost readouts are set in the mono face. Prose never is.

Light mode only for now.

## Colours

One idea decides every colour: a scout working through a catalog marks the find with flagging tape. Everything that isn't the find is pencil on paper, so the find is the only colour on the screen.

- **Paper** `#ebedea` is the page behind the results and the ground of the catalog field in the hero. It is a cool grey-green, the colour of survey and field-book paper, so it reads as working paper rather than a warm "premium" cream.
- **Surface** `#ffffff` is the hero ground, cards and the comparison table. Cards are told apart from the page by tone alone.
- **Sunken** `#e5e8e5` is chips, the table header, inline code and loading skeletons.
- **Ink** `#1d2125` is graphite, a pencil grey with a little blue in it rather than pure black. It sets headings and body, fills the primary button, and is the ground of code blocks, the OpenUI Lang panel and the footer. **Ink 2** `#30363c` is its hover and the code panel header.
- **Body** `#464d53` (7.7:1 on paper) for descriptions and the answer. **Mute** `#5d646a` (5.0:1 on paper) for captions and metadata.
- **Flag** `#ff6a2b` is blaze orange, the colour of survey flagging tape, chosen because it is the colour people use to say "here" in a field. It fills the best-match card and the matching tile in the hero's catalog field, and nothing else large. Graphite text on it passes at 5.7:1; secondary text uses **flag muted** `#4a2712` (4.6:1).
- **Flag deep** `#c4480f` is the same orange dark enough to be text (4.9:1 on white): the focus ring and the number of the step to start with.
- **Flag soft** `#ffe3d4` and **flag tint** `#fff4ee` mark the recommended column in Compare. Flag soft is also the ground of error notices, with **error ink** `#8a2c06`.
- **Flag chip** `#ff8a52` is chips and empty fit bars on the flag, and component names in the code panel.
- **Code ink** `#eef0f1` and **code mute** `#aab1b7` are text on graphite.

**Fit is not a traffic light.** "Strong fit", "Partial fit" and "No fit" are always written out, beside a three-bar meter in graphite: three bars filled for strong, two for partial, one for none. The text steps down from ink to body to mute. No green, amber or red.

Info notices use sunken with ink text. Links are ink and underlined. There is no blue, no gradient, and no second accent.

## Typography

- **Sans** (Inter, weights 400/500/600) for everything a person reads. Never use 700 or heavier.
- **Mono** (JetBrains Mono, weight 400) for the technical layer only: `consistent-code-review`, `arm-pz/spec-first/SKILL.md`, `npx skills add ...`, `412 in / 96 out tokens · $0.0004`.
- Headings are sentence case, no full stop at the end, no all-caps. Small labels may be uppercase only in mono-sm with 0.04em tracking (table headers, section eyebrows).
- Body text is 15px. Descriptions inside cards are body-sm 14px in **body** colour.

| Token | Size / line | Weight | Use |
|---|---|---|---|
| title-lg | 28 / 36 | 600 | Page title, the question echoed back |
| title-md | 20 / 28 | 600 | Section titles ("Top matches", "Compare") |
| title-sm | 16 / 24 | 600 | Skill name on a card |
| body-md | 15 / 24 | 400 | Answer text, paragraphs |
| body-sm | 14 / 20 | 400 | Card description, table cells |
| label | 13 / 18 | 500 | Buttons, chips, badges, form labels |
| caption | 12 / 16 | 400 | Metadata, footnotes |
| mono-md | 13 / 20 | 400 | Install commands, code blocks |
| mono-sm | 12 / 16 | 400 | Repo path, table header, cost readout |

## Layout and spacing

- 4px base unit. Use the spacing tokens only.
- Results sit in a single centred column, max 960px. The comparison view may widen to 1200px.
- Card grid: one column under 720px, two from 720px, three from 1080px. Gap 16px.
- Card padding 20px (md + xxs). Gaps inside a card: 8px between name and path, 12px between blocks.
- Section spacing: 32px between sections, 48px above the footer.
- Touch targets at least 40px tall.

## Elevation and shape

- Cards have no border and no shadow: white on paper is enough.
- Radius: 6px for small buttons, 8px for inputs, code blocks and the primary button, 14px for cards, the table and panels; pill only for chips. Do not use pill-shaped buttons.
- Focus: a 2px flag-deep outline, offset 2px, on every focusable element (graphite on the flag card).

## Components

### Search box (`search-input`)
The first thing a person uses. Paper fill on the white hero, radius 12px, 52px tall, 18px text, placeholder in mute: "e.g. review my PR before merging", and the primary button "Find skills" (ink fill) inside the same row. Focus shows a 3px flag outline.

### Primary and secondary buttons
- `button-primary`: ink fill, on-ink text, label type, height 36px (40px in the search row), padding 0 16px, radius 6px. Hover: `#292524`.
- `button-secondary` (follow-up questions): surface fill on paper, ink text, no border, 42px. Hover: ink fill, white text.
- `button-ghost`: no fill or border, body text; hover fill surface-sunken. Use for "Copy", "Open SKILL.md", "Show more".
One primary button per view.

### Skill card (`skill-card`)
The core unit. One skill per card.
- Surface fill on paper, radius 14px, padding 24px. No border or shadow.
- Top row: skill name in title-sm (ink), and on the right a fit badge.
- Second row: repo path in mono-sm, mute, e.g. `arm-pz/consistent-code-review`.
- Description: body-sm, body colour, at most 3 lines, then "Show more".
- "Why it fits": one sentence in body-sm, ink, starting with a small label "Why" in label weight. This comes from the answer, not the SKILL.md.
- Install block (`code-inline-block`): surface-sunken fill, radius 6px, mono-md, one command per line, a ghost "Copy" button at the right edge.
- Footer row: category chips on the left, "Open SKILL.md" ghost button on the right.
- The whole card is not a link. Only the buttons are clickable.

### Best match (`skill-card-top`)
The first result only, and the one dominant thing on the screen. It spans the full row on a flag-orange ground with graphite text, the name at display size (28 to 40px), a small graphite flag and "Best match" above it, and the same skill flagged in the hero's catalog field, and two columns from 900px: what the skill is on the left, fit, why, install command and links on the right. No gradient, no glow.

### Badges and chips
- `fit-meter`: three graphite bars (6, 10, 14px tall) and the fit word in label type. Filled bars: 3 strong, 2 partial, 1 none. On the flag card the empty bars are flag chip.
- `category-chip`: pill, caption type, surface-sunken fill, body text, 2px 10px padding. For tags like "code review", "job search", "email".
- `sample-chip`: pill, 36px, paper fill, ink text. Active: ink fill, white text.

### Comparison view (`compare-table`)
For "compare these skills" answers.
- Skills are columns (2 to 4), attributes are rows: What it does, Best for, Inputs, Output, Needs, Install.
- Container: surface fill, radius 14px, overflow hidden, horizontal scroll under 720px with the first column sticky.
- Header row: surface-sunken fill, skill name in title-sm on the first line and repo path in mono-sm below.
- Row labels: sans 14px, weight 500, mute, sentence case. Cells: 15px ink, 16px 20px padding, sunken row dividers, no vertical dividers.
- The recommended column gets a flag-soft header with "Best match" and flag-tint cells. The Fit row uses the fit meter.
- Keep each cell to one or two short lines. Long text belongs on the card, not in the table.

### Step list (`step-list`)
For multi-skill workflows ("first plan, then build, then review").
- A row of white step cards (one column on phones), each opening with its number at 44px: flag deep for the step to start with, a pale grey for the rest.
- Step content: title-sm for the step name, then a compact skill reference (skill name in mono-md, ink, plus its fit badge), then one body-sm line on what this step produces.
- Current or recommended starting step: circle filled ink with on-ink number.
- Steps may hold a collapsed skill card that expands on click.

### Answer block (`answer`)
The assistant's written reply above the cards. Body-md, ink, max 68 characters per line, no card chrome, just the page. Skill names inside the text are mono-md and link to their card on the same page. End with a cost footnote in mono-sm mute: `412 in / 96 out tokens · ~$0.0004`.

### Empty and error states
- **Nothing fits** (`empty-no-match`): a white panel, title 24 to 32px "No skill fits this task yet", one sentence on how to rephrase, and up to three rephrasings as sunken buttons. Do not show weak matches as if they fit.
- **Error** (`notice-error`): flag-soft fill, error-ink text, radius 8px, one sentence.
- **Info** (`notice-info`): sunken fill, ink text, same shape.

### Loading
Skeleton cards with surface-sunken blocks in the card layout, a slow 1.5s opacity pulse. No spinners in the results area. The search button shows "Finding..." while busy.

### Page frame
- Top bar 72px on the white hero: the scout mark (a graphite lens with an orange centre) and "skill-scout" on the left, a link to the catalog in mute on the right.
- Footer: a graphite band, code-mute text, code-ink links.

## Motion
Short and functional: 120ms for hover and focus, 180ms ease-out for expand and collapse. Respect `prefers-reduced-motion` by turning all of it off.

## Accessibility
- Text contrast at least 4.5:1; every colour pair above meets it on its intended fill.
- Fit is always shown with a word, not colour alone.
- Every button has a visible label or an `aria-label` ("Copy install command for spec-first").
- Cards are `article` elements with the skill name as the heading. The comparison view is a real `table` with `th scope`.
- Keyboard: Tab reaches the search box, filter chips, then each card's buttons in reading order.

## Do and don't

### Do
- Keep everything but the find in graphite and paper, so the orange flag carries attention.
- Put anything copyable in mono with a Copy button.
- Use the same skill card everywhere a skill appears: results, comparison expansion and step lists.
- Use the tokens in this file. If something is missing, add a token here first, then use it.

### Don't
- Don't use orange for anything but the find, focus and the first step. Don't use gradients, glows, glass or coloured shadows.
- Don't add a second accent colour or colour-code categories.
- Don't use pill-shaped buttons, all-caps headings or weights above 600.
- Don't set prose in mono or put long paragraphs in table cells.
- Don't show a skill or link that the search did not return.

## CSS variables

For a plain CSS or Tailwind setup. When wiring OpenUI, map its theme values to these same tokens rather than inventing new ones.

```css
:root {
  --ss-paper: #ebedea;
  --ss-surface: #ffffff;
  --ss-sunken: #e5e8e5;
  --ss-ink: #1d2125;
  --ss-ink-2: #30363c;
  --ss-body: #464d53;
  --ss-mute: #5d646a;
  --ss-flag: #ff6a2b;
  --ss-flag-deep: #c4480f;
  --ss-flag-soft: #ffe3d4;
  --ss-flag-tint: #fff4ee;
  --ss-flag-muted: #4a2712;
  --ss-flag-chip: #ff8a52;
  --ss-code-ink: #eef0f1;
  --ss-code-mute: #aab1b7;
  --ss-error-ink: #8a2c06;

  --ss-font-sans: Inter, ui-sans-serif, system-ui, sans-serif;
  --ss-font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --ss-radius-sm: 6px;
  --ss-radius-md: 8px;
  --ss-radius-lg: 14px;
  --ss-radius-pill: 9999px;
}
```

## Credits

This file is adapted from the Vercel analysis (`design-md/vercel/DESIGN.md`) in [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md). That analysis is a third-party reading of vercel.com's public CSS and is not affiliated with Vercel. From it, skill-scout kept the starting structure: a light canvas, a 4px spacing scale and a monospaced technical layer. It deliberately drops Vercel's identity: the multi-colour mesh gradient, the Geist typefaces, pill-shaped buttons, period-ended headlines and dark polarity bands. The palette, type pairing, radii, accent and every component above are skill-scout's own.

The source repository is released under the MIT License:

> MIT License
>
> Copyright (c) 2026 VoltAgent
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
