---
version: beta
name: skill-scout
description: "The visual language for skill-scout, the search assistant for the skillsmith.tech skill catalog. Each matched skill is shown as its SKILL.md file: a white page with a file tab on top and the install command at its foot. Paper and stone for the page, ink for the model's own OpenUI Lang, and oxblood only for the main action and the best fit."

colors:
  paper: "#f5f5f2"     # hero ground
  stone: "#e9e9e4"     # the answer field behind the cards
  surface: "#ffffff"   # cards, the ask box, the compare table, the step list
  sunken: "#f1f1ed"    # chips and zebra rows on a card
  ink: "#18191b"       # headings, body, the source pane, code blocks, footer
  body: "#3b3d41"      # lead and answer text (10.6:1 on paper)
  muted: "#5c5f64"     # metadata, descriptions, placeholders (5.3:1 on stone, 6.3:1 on white)
  edge: "#d6d6d0"      # outlines on inputs and quiet buttons only
  accent: "#8e1c32"    # oxblood: Find skills, the best-fit tab and top rule, the first step number, focus (8.9:1 on white)
  accent-deep: "#6f1526" # hover and busy state of the accent button
  code-ink: "#e8e6e1"  # text on ink
  code-mute: "#a4a7ac" # strings and secondary text on ink (7.2:1)
  code-act: "#f2a7b6"  # @actions and the streaming caret on ink

typography:
  sans: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
  mono: "JetBrains Mono, ui-monospace, Menlo, monospace"   # only for text you copy or the model wrote
  small:   { font: sans, size: 14px, weight: 400-600, line: 1.45 }
  body:    { font: sans, size: 16px, weight: 400, line: 1.5 }
  lead:    { font: sans, size: 20px, weight: 400-600, line: 1.45 }
  head:    { font: sans, size: 30px, weight: 600, line: 1.15, tracking: -0.02em }
  display: { font: sans, size: "46px to 96px", weight: 600, line: 0.98, tracking: -0.035em }

spacing:
  unit: 4px
  gutter: "20px to 64px (4vw)"
  section-gap: 48px

rounded:
  chip: 6px     # chips, notices, code tags
  tab: 8px      # the SKILL.md file tab (top corners only)
  card: 10px    # cards, the step list, the compare table
  field: 14px   # the ask box
  pill: 9999px  # sample tasks, follow-up asks, toggles

shadow: none  # surfaces are told apart by tone

layout:
  hero: "headline left, lead right, ask box full width under both"
  workspace: "answer field (stone) beside a 470px source pane (ink) from 1100px; stacked below"
  card-grid: "best fit takes the full row; other matches two across; one column under 720px"
---

# skill-scout design system

## Overview

skill-scout answers one question: which agent skill should I install for this task? Every skill in the catalog is a SKILL.md file, so the page shows each match as that file. A card is a white page with a file tab on its top edge that reads `SKILL.md`. The tab of the best fit is oxblood and says so, and that card takes the full row. The install command sits at the foot of every card, ready to copy.

The second idea is honesty about how the answer is made. The model answers in OpenUI Lang, and the source pane on the right shows those lines on an ink field as they stream in, next to the cards they turn into.

References checked while designing: linear.app (the product itself as the hero), vercel.com (restraint, one typeface, large tight headline), exa.ai (the search box as the main object of the first screen), raycast.com/store (extension cards with one clear install action).

## Colours

The page is paper, then stone. Cards are white on stone, so they read by tone with no shadow or outline. Ink is used as a whole field twice: the source pane and the footer. Oxblood is the only colour. It marks the action (Find skills) and the best fit (its file tab, its top rule, the first step's number, the best column in Compare). Nothing else is coloured: headings, icons, chips and links stay in ink.

Contrast: body and lead text pass 10:1 on paper; muted text passes 5.3:1 on stone and 6.3:1 on white; white on oxblood passes 8.9:1; code text on ink passes 7:1 or more.

## Typography

One family, Schibsted Grotesk, at five sizes far apart (14, 16, 20, 30, and a display from 46 to 96px). The headline is set large and tight (line 0.98, tracking -0.035em) and always breaks as "Find the skill / for the job." Weight stays at 400 for reading and 600 for names and headings. JetBrains Mono appears only where the text is code: install commands, the CLI command and the OpenUI Lang pane.

## Layout and spacing

One pair of outer margins, the gutter, from 20px on a phone to 64px on a wide screen. The hero is left-aligned: headline on the left, lead on the right sitting on the headline's baseline, then the ask box across the full width. Below it the workspace splits into the answer field and the source pane, which runs to the right edge of the window like an editor pane. Under 1100px the pane drops below the answer; under 720px everything is one column and the sample tasks scroll sideways.

## Components

### Ask box
White field with a 1px edge outline, 14px corners, a 20px input and the oxblood Find skills button inside it on the right. On a phone the button sits under the input at full width.

### Skill card (a SKILL.md file)
File tab (`SKILL.md`) on the top-left edge, then a white body: name (20px, 600) with the repo under it and the fit meter on the right; one sentence on why it fits, in ink; the SKILL.md description in muted text, clamped to three lines with Show more; then the install command in an ink code block with Copy, the tags and a Read the SKILL.md link.

### Best fit
The same card with an oxblood tab that adds "Best fit for this task", a 3px oxblood top rule, a 30px name and a two-part body: reasons on the left, install and links on the right. It takes the full row. When only one other match follows, that card takes the full row too, in the same two-part layout.

### Fit meter
Three rising bars filled in ink to the fit (strong 3, partial 2, none 1) and the words Strong fit, Partial fit or No fit beside them. Never colour alone.

### Compare
A white table, skills as columns, attributes as rows with zebra rows in sunken. The recommended column has a Best fit tag and an oxblood top rule.

### Steps
A real sequence, so it is numbered. One white strip divided into columns, one per step: a 30px number (oxblood for the step to start with), the step title, the skill as a code tag, what it produces and the fit meter. Stacks into rows on a phone.

### Follow-ups and no match
Follow-up asks are outlined ink pills that fill with ink on hover. No match is a white panel with a 30px heading, one sentence on how to rephrase and the asks.

### Source pane
Ink field, a 20px heading "What the model sent", a count of lines received, then the OpenUI Lang in 12.5px mono: component names in white, statement names in code ink, strings in code mute, @actions in rose, and a rose caret while streaming.

## Motion

One moving thing: the answer itself, as cards appear line by line while the source streams, with a blinking caret in the pane. No entrance animations. The caret stops under reduced motion.

## Accessibility

Visible 2px oxblood focus ring on everything. Fit is always written in words. Buttons are real buttons and links open GitHub only. All text sizes are 14px or more except code (12.5 to 13px, on ink at 7:1 or better).

## Do and don't

### Do
- Keep oxblood to the action and the best fit.
- Let tone separate surfaces: paper, stone, white, ink.
- Use mono only for code someone could copy or the model wrote.

### Don't
- Don't add shadows, gradients or glows.
- Don't colour headings, icons, chips or links.
- Don't add labels above headings or numbers to things that are not a sequence.

## CSS variables

```css
:root {
  --paper: #f5f5f2;
  --stone: #e9e9e4;
  --surface: #ffffff;
  --sunken: #f1f1ed;
  --ink: #18191b;
  --body: #3b3d41;
  --muted: #5c5f64;
  --edge: #d6d6d0;
  --accent: #8e1c32;
  --accent-deep: #6f1526;
  --accent-ink: #ffffff;
  --code-bg: #18191b;
  --code-ink: #e8e6e1;
  --code-mute: #a4a7ac;
  --code-act: #f2a7b6;
  --sans: "Schibsted Grotesk", "Helvetica Neue", Arial, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
  --t-small: 14px;
  --t-body: 16px;
  --t-lead: 20px;
  --t-head: 30px;
  --t-display: clamp(46px, 6.4vw, 96px);
  --gutter: clamp(20px, 4vw, 64px);
  --r-chip: 6px;
  --r-tab: 8px;
  --r-card: 10px;
  --r-field: 14px;
  --pill: 999px;
}
```

## Credits

This file is adapted from the Vercel analysis (`design-md/vercel/DESIGN.md`) in [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md). That analysis is a third-party reading of vercel.com's public CSS and is not affiliated with Vercel. From it, skill-scout kept the starting structure: a light canvas, a 4px spacing scale and monospace kept for code. It deliberately drops Vercel's identity: the multi-colour mesh gradient and the Geist typefaces. The palette, type pairing, radii, accent and every component above are skill-scout's own.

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
