---
version: alpha
name: skill-scout
description: "The visual language for skill-scout, the search assistant for the skillsmith.tech skill catalog. A calm, light, ink-on-white system: hairline cards on a warm off-white page, one copper accent used only to mark the best match and focus, and a monospaced layer for anything technical (skill names, repo paths, install commands). Built so an agent can render matched skills as cards, side-by-side comparisons and step lists that all look like one product."

colors:
  # Surfaces
  field: "#10261f"           # deep spruce: hero, best match, footer
  field-ink: "#eef3ef"
  field-muted: "#a9bab1"
  page: "#f3f2ee"            # stone page behind the results
  surface: "#ffffff"         # cards, dialogs, the search box
  surface-sunken: "#f5f5f4"  # code blocks, table header, hover fill, skeletons
  hairline: "#e7e5e4"        # 1px borders and dividers
  hairline-strong: "#d6d3d1" # input borders, stronger dividers
  # Text
  ink: "#1c1917"             # headings, body, primary buttons
  body: "#57534e"            # secondary text, descriptions
  mute: "#6f6863"            # captions, placeholders, metadata
  on-ink: "#ffffff"          # text on ink fills
  # Accent (one only)
  copper: "#b45309"          # best-match marker, focus ring, active filter
  copper-soft: "#fef3e2"     # best-match badge fill, selected row tint
  # Fit levels (how well a skill matches the task)
  fit-strong: "#166534"
  fit-strong-soft: "#e8f5ec"
  fit-partial: "#a16207"
  fit-partial-soft: "#fdf6dd"
  fit-none: "#b91c1c"
  fit-none-soft: "#fdecec"
  info: "#1d4ed8"
  info-soft: "#e8eefc"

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
  sm: 6px      # buttons, inputs, code blocks, table
  md: 10px     # cards, dialogs
  pill: 9999px # badges and filter chips only

shadow:
  card: "0 0 0 1px #e7e5e4, 0 1px 2px rgba(28,25,23,0.04)"
  card-hover: "0 0 0 1px #d6d3d1, 0 2px 4px rgba(28,25,23,0.05), 0 8px 16px -8px rgba(28,25,23,0.08)"
  overlay: "0 0 0 1px #e7e5e4, 0 8px 16px -4px rgba(28,25,23,0.08), 0 24px 32px -8px rgba(28,25,23,0.10)"
  focus: "0 0 0 2px #ffffff, 0 0 0 4px #b45309"

layout:
  max-width: 960px          # results column
  wide-max-width: 1200px    # comparison view
  card-grid: "1 column under 720px, 2 columns from 720px, 3 columns from 1080px"
---

# skill-scout design system

## Overview

skill-scout answers one question: which skill should I use for this task? The screen exists to help a person compare a few skills quickly and copy the right one. So the design stays out of the way. It is a light, quiet system: a warm off-white page, white cards held by a 1px hairline and a very soft shadow, ink-black text, and a single copper accent.

Three rules carry the whole look:

1. **Scale and ground do the structure.** Hierarchy comes from type size and from flat colour fields: a deep spruce field for the hero, the best match and the footer, a stone page, white cards. Not from borders or shadows.
2. **Copper means "this one".** The accent marks the best match, the focused control and the active filter. Nothing else is copper.
3. **Mono means "you can copy this".** Skill names in technical contexts, repo paths, file names, install commands and token/cost readouts are set in the mono face. Prose never is.

Light mode only for now. The deep field is a ground colour inside the light page, not a dark theme.

## Colours

- **Field** `#10261f` (deep spruce) with **field ink** `#eef3ef` and **field muted** `#a9bab1` is the ground of the hero, the best-match card and the footer. On the field, copper lightens to `#f2a65e` and the fit colours to their light versions.
- **Page** `#f3f2ee` (stone) is the background of the results. **Surface** `#ffffff` is for cards, dialogs and the search box, so they lift slightly off the page.
- **Surface sunken** `#f5f5f4` is for code blocks, the table header row, hover fills and loading skeletons.
- **Hairline** `#e7e5e4` is every 1px border and divider. **Hairline strong** `#d6d3d1` is for input borders and a card's hover border.
- **Ink** `#1c1917` for headings, body text and the primary button. **Body** `#57534e` for descriptions and secondary text. **Mute** `#6f6863` for captions, metadata and placeholders.
- **Copper** `#b45309` (5:1 on white) for the best-match marker, focus ring and active filter chip. **Copper soft** `#fef3e2` for the best-match badge fill and a selected row.
- **Fit colours** show how well a skill matches the task. Always pair the colour with a word ("Strong fit", "Partial fit", "No fit"), never colour alone:
  - Strong `#166534` on `#e8f5ec`
  - Partial `#a16207` on `#fdf6dd`
  - None `#b91c1c` on `#fdecec`
- **Info** `#1d4ed8` on `#e8eefc` for neutral notices ("Index last built 2 days ago").

Links are ink and underlined, not blue. Do not add any other accent colour, gradient or tinted background.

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

- Cards use `shadow.card`: a hairline ring plus a 1-2px soft shadow. On hover, `shadow.card-hover`. Never a single heavy drop shadow.
- Dialogs, menus and toasts use `shadow.overlay`.
- Radius: 6px for buttons, inputs, code blocks and tables; 10px for cards and dialogs; pill only for badges and filter chips. Do not use pill-shaped buttons.
- Focus: `shadow.focus` (2px white gap, 2px copper ring) on every focusable element. Never remove the outline without this replacement.

## Components

### Search box (`search-input`)
The first thing on the page. Surface fill, 1px hairline-strong border, radius 6px, height 48px, body-md text, a search icon at left in mute, and a primary button "Find skills" at right inside the same row. Placeholder in mute: "Describe the task, e.g. review a PR before merging". Focus shows the copper ring.

### Primary and secondary buttons
- `button-primary`: ink fill, on-ink text, label type, height 36px (40px in the search row), padding 0 16px, radius 6px. Hover: `#292524`.
- `button-secondary`: surface fill, ink text, 1px hairline-strong border, same size. Hover: surface-sunken fill.
- `button-ghost`: no fill or border, body text; hover fill surface-sunken. Use for "Copy", "Open SKILL.md", "Show more".
One primary button per view.

### Skill card (`skill-card`)
The core unit. One skill per card.
- Surface fill, `shadow.card`, radius 10px, padding 20px.
- Top row: skill name in title-sm (ink), and on the right a fit badge.
- Second row: repo path in mono-sm, mute, e.g. `arm-pz/consistent-code-review`.
- Description: body-sm, body colour, at most 3 lines, then "Show more".
- "Why it fits": one sentence in body-sm, ink, starting with a small label "Why" in label weight. This comes from the answer, not the SKILL.md.
- Install block (`code-inline-block`): surface-sunken fill, radius 6px, mono-md, one command per line, a ghost "Copy" button at the right edge.
- Footer row: category chips on the left, "Open SKILL.md" ghost button on the right.
- The whole card is not a link. Only the buttons are clickable.

### Best match (`skill-card-top`)
The first result only, and the one dominant thing on the screen. It spans the full row on the deep field, with the name at display size (28 to 40px), a "Best match" label in light copper above it, and two columns from 900px: what the skill is on the left, fit, why, install command and links on the right. No gradient, no glow.

### Badges and chips
- `fit-badge`: pill, label type, 2px 10px padding, fit-soft fill with fit text colour and the fit word. A 6px dot in the fit colour before the word is allowed.
- `category-chip`: pill, caption type, surface-sunken fill, body text, 2px 10px padding. For tags like "code review", "job search", "email".
- `filter-chip`: pill, label type, height 32px, surface fill with hairline border. Active: copper-soft fill, copper text, copper border. Used in a single wrapping row above the results.

### Comparison view (`compare-table`)
For "compare these skills" answers.
- Skills are columns (2 to 4), attributes are rows: What it does, Best for, Inputs, Output, Needs, Install.
- Container: surface fill, `shadow.card`, radius 6px, overflow hidden, horizontal scroll under 720px with the first column sticky.
- Header row: surface-sunken fill, skill name in title-sm on the first line and repo path in mono-sm below.
- Row labels: sans 14px, weight 500, mute, sentence case. Cells: body-sm, ink, 12px 16px padding, hairline row dividers, no vertical dividers.
- The recommended column gets a copper-soft header and a "Best match" badge. Fit badges may appear in a "Fit" row.
- Keep each cell to one or two short lines. Long text belongs on the card, not in the table.

### Step list (`step-list`)
For multi-skill workflows ("first plan, then build, then review").
- A row of white step cards (one column on phones), each opening with its number at 44px: copper for the step to start with, a quiet stone tone for the rest.
- Step content: title-sm for the step name, then a compact skill reference (skill name in mono-md, ink, plus its fit badge), then one body-sm line on what this step produces.
- Current or recommended starting step: circle filled ink with on-ink number.
- Steps may hold a collapsed skill card that expands on click.

### Answer block (`answer`)
The assistant's written reply above the cards. Body-md, ink, max 68 characters per line, no card chrome, just the page. Skill names inside the text are mono-md and link to their card on the same page. End with a cost footnote in mono-sm mute: `412 in / 96 out tokens · ~$0.0004`.

### Empty and error states
- **Nothing fits** (`empty-no-match`): a card with dashed 1px hairline-strong border, no shadow, centred text. Title-sm "No skill fits this task yet", body-sm suggestion to rephrase, and up to three ghost-button rephrasing suggestions. Do not show weak matches as if they fit.
- **Error** (`notice-error`): fit-none-soft fill, fit-none text, radius 6px, 12px 16px padding, one sentence plus a "Try again" secondary button.
- **Info** (`notice-info`): info-soft fill, info text, same shape.

### Loading
Skeleton cards with surface-sunken blocks in the card layout, a slow 1.5s opacity pulse. No spinners in the results area. The search button shows "Finding..." while busy.

### Page frame
- Top bar 56px, surface fill, bottom hairline. Left: "skill-scout" in title-sm plus "by skillsmith.tech" in caption mute. Right: a ghost link to the skill catalog.
- Footer: caption mute, hairline top border, the index date and a link to the repo.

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
- Keep the page light and quiet; let the skill names and the copper best-match marker carry attention.
- Put anything copyable in mono with a Copy button.
- Use the same skill card everywhere a skill appears: results, comparison expansion and step lists.
- Use the tokens in this file. If something is missing, add a token here first, then use it.

### Don't
- Don't use dark backgrounds beyond the deep field, gradients, glow effects or glassmorphism.
- Don't add a second accent colour or colour-code categories.
- Don't use pill-shaped buttons, all-caps headings or weights above 600.
- Don't set prose in mono or put long paragraphs in table cells.
- Don't show a skill or link that the search did not return.

## CSS variables

For a plain CSS or Tailwind setup. When wiring OpenUI, map its theme values to these same tokens rather than inventing new ones.

```css
:root {
  --ss-field: #10261f;
  --ss-field-ink: #eef3ef;
  --ss-field-muted: #a9bab1;
  --ss-page: #f3f2ee;
  --ss-surface: #ffffff;
  --ss-surface-sunken: #f5f5f4;
  --ss-hairline: #e7e5e4;
  --ss-hairline-strong: #d6d3d1;
  --ss-ink: #1c1917;
  --ss-body: #57534e;
  --ss-mute: #6f6863;
  --ss-on-ink: #ffffff;
  --ss-copper: #b45309;
  --ss-copper-soft: #fef3e2;
  --ss-fit-strong: #166534;
  --ss-fit-strong-soft: #e8f5ec;
  --ss-fit-partial: #a16207;
  --ss-fit-partial-soft: #fdf6dd;
  --ss-fit-none: #b91c1c;
  --ss-fit-none-soft: #fdecec;
  --ss-info: #1d4ed8;
  --ss-info-soft: #e8eefc;

  --ss-font-sans: Inter, ui-sans-serif, system-ui, sans-serif;
  --ss-font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --ss-radius-sm: 6px;
  --ss-radius-md: 10px;
  --ss-radius-pill: 9999px;

  --ss-shadow-card: 0 0 0 1px #e7e5e4, 0 1px 2px rgba(28, 25, 23, 0.04);
  --ss-shadow-card-hover: 0 0 0 1px #d6d3d1, 0 2px 4px rgba(28, 25, 23, 0.05), 0 8px 16px -8px rgba(28, 25, 23, 0.08);
  --ss-shadow-overlay: 0 0 0 1px #e7e5e4, 0 8px 16px -4px rgba(28, 25, 23, 0.08), 0 24px 32px -8px rgba(28, 25, 23, 0.10);
  --ss-focus: 0 0 0 2px #ffffff, 0 0 0 4px #b45309;
}
```

## Credits

This file is adapted from the Vercel analysis (`design-md/vercel/DESIGN.md`) in [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md). That analysis is a third-party reading of vercel.com's public CSS and is not affiliated with Vercel. From it, skill-scout keeps the structure: light canvas, ink-on-white hierarchy, hairline-plus-soft-shadow cards, a 4px spacing scale and a monospaced technical layer. It deliberately drops Vercel's identity: the multi-colour mesh gradient, the Geist typefaces, pill-shaped buttons, period-ended headlines and dark polarity bands. The palette, type pairing, radii, accent and every component above are skill-scout's own.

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
