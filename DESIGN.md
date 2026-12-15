---
name: Code Council
description: A multi-agent code run, recorded as the unified diff the council wrote.
colors:
  paper: "#fbfbf8"
  sheet: "#ffffff"
  well: "#f3f3ee"
  rule: "#e3e3dc"
  rule-strong: "#cfcfc6"
  ink: "#1f2328"
  ink-soft: "#454b53"
  muted: "#656b73"
  faint: "#9aa0a7"
  add: "#e6f4ea"
  add-ink: "#1f7a45"
  rem: "#fbe9e7"
  rem-ink: "#b3261e"
  hunk: "#e8eefc"
  hunk-ink: "#2f5bbf"
  warn: "#fbf1dc"
  warn-ink: "#8a5a00"
typography:
  title:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.6
  body:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "\"tnum\" 1, \"liga\" 0, \"calt\" 0"
  code:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.333
rounded:
  cell: "1px"
  sm: "4px"
  md: "6px"
spacing:
  hair: "2px"
  xs: "6px"
  sm: "10px"
  md: "12px"
  lg: "20px"
  xl: "32px"
  section: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.ink-soft}"
  button-primary-disabled:
    backgroundColor: "{colors.well}"
    textColor: "{colors.faint}"
  button-ghost:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.well}"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
  input-disabled:
    backgroundColor: "{colors.well}"
    textColor: "{colors.faint}"
  hunk-header:
    backgroundColor: "{colors.hunk}"
    textColor: "{colors.hunk-ink}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  step-line-approved:
    backgroundColor: "{colors.add}"
    padding: "6px 0"
  step-line-rejected:
    backgroundColor: "{colors.rem}"
    padding: "6px 0"
  chip-critical:
    backgroundColor: "{colors.rem}"
    textColor: "{colors.rem-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 6px"
  chip-major:
    backgroundColor: "{colors.warn}"
    textColor: "{colors.warn-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 6px"
  chip-minor:
    backgroundColor: "{colors.well}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 6px"
---

# Design System: Code Council

## Overview

**Creative North Star: "The Unified Diff"**

The interface is a patch the council wrote. Each iteration is an `@@` hunk header, each agent step is a numbered gutter line, and the reviewer's verdict lands as an added line (approved) or a removed line (changes requested). Everything is set in one monospace face on a light paper ground with hairline rules, so the page reads like the output of `git diff`, not like an app with cards.

Density is high and calm: lines are 6px apart vertically, metrics are tabular and right-aligned, and the only colour on screen is the diff tint that carries meaning. The form is part of the same document: its label is the `@@ task @@` hunk, and its controls are flat 1px-bordered fields. The system rejects the default look for this category: a form card, a stack of rounded step cards, and a dark code panel.

**Key Characteristics:**
- One mono face (JetBrains Mono) at one body size, with tabular numerals and ligatures turned off.
- Paper ground, white control sheets, hairline rules. Flat; the only shadow is on overlay popups.
- Diff tints are semantic only: green add, red remove, blue hunk, amber warn.
- Step state is shown by the gutter rule's form (solid, dashed, double) as well as by colour.
- Diff notation is the visual vocabulary: `@@ … @@`, `+`, `−`, `›`, `!`, `·`, `→`.

## Colors

A near-white warm paper with cool grey ink and four pale diff tints, each paired with a dark ink of the same hue.

### Primary
- **Hunk Blue Ink** (#2f5bbf): Hunk header text, the `@@ task @@` label, focus outline (2px, 2px offset), text caret, open Select trigger border, focused textarea border, the running gutter rule. The one interactive and structural accent.
- **Hunk Blue Tint** (#e8eefc): Hunk header bands, highlighted Select items, focused tab background, text selection.

### Secondary
- **Add Green Ink** (#1f7a45) on **Add Green Tint** (#e6f4ea): Approved reviewer lines, the `+` sign, filled score cells when approved, positive score deltas, "approved" totals, the `+` column of generated files.
- **Remove Red Ink** (#b3261e) on **Remove Red Tint** (#fbe9e7): Changes-requested reviewer lines, failed steps, the `−` and `!` signs, filled score cells when rejected, negative deltas, run errors, critical issue chips.

### Tertiary
- **Warn Amber Ink** (#8a5a00) on **Warn Amber Tint** (#fbf1dc): The `json retry` chip and major issue chips. Never a line tint.

### Neutral
- **Paper** (#fbfbf8): Page ground, `theme-color`, text on the primary button.
- **Sheet** (#ffffff): Control fields, ghost button, Select popup.
- **Well** (#f3f3ee): Disabled fields, ghost button hover, stepper hover, minor issue chip.
- **Rule** (#e3e3dc): Header and column dividers, issue separators, tab list baseline, empty score cells, stepper dividers.
- **Strong Rule** (#cfcfc6): Control borders, done gutter rule, the totals rule, generated-file gutter, scrollbar thumb.
- **Ink** (#1f2328): Body text, primary button fill, active tab text and indicator.
- **Soft Ink** (#454b53): Review summary, issue suggestions, primary button hover.
- **Muted** (#656b73): Every secondary text that carries information: gutter numbers, providers, labels, metrics, file paths, hints, placeholders, inactive tabs.
- **Faint** (#9aa0a7): Decorative or disabled only: the neutral `·` sign, the `—` empty metric, disabled control text, hover border on controls.

### Named Rules
**The Tint Means Something Rule.** A diff tint appears only where it states a fact: add = approved, remove = changes requested or error, hunk = iteration or section header, warn = retry or major issue. No tint is used for decoration or emphasis.

**The Faint Is Not Text Rule.** Anything a reader needs to read uses Muted (#656b73) or darker. Faint (#9aa0a7) is reserved for decorative marks and disabled states.

## Typography

**Body Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo, monospace)

**Character:** A single engineering mono for every role, including headings and controls. Hierarchy comes from weight, colour and the hunk band, never from size jumps.

### Hierarchy
- **Title** (600, 0.875rem, 1.6): The `code-council` wordmark, step signs, the `n/10` score, the totals row. Same size as body; weight alone lifts it.
- **Body** (400, 0.875rem, 1.6): Everything else, including hunk headers, controls and step lines. Summaries and issue text cap at 62–72ch.
- **Code** (400, 0.8125rem, 1.625): Generated file contents inside the new-file hunk.
- **Label** (400, 0.75rem, 1rem line): Field hints, issue severity chips, the `json retry` chip, step metrics below the `@3xl` container, the copy button.
- Button text uses weight 500.

### Named Rules
**The One Size Rule.** The body size (14px) is the ceiling. No display or headline scale exists; hierarchy is weight, ink and the hunk band.

**The Code As Typed Rule.** Tabular numerals on, ligatures off (`font-variant-ligatures: none`), so `=>` and `!==` render as typed and columns of numbers align.

## Layout

A header strip (52px tall, 1px Rule below) over a two-column split. At `lg` (1024px) the aside is 23rem; at `xl` (1280px) it is 27.5rem; the run column takes the rest (`minmax(0,1fr)`). The aside is sticky and scrolls on its own. The column divider is the main column's left border (1px Rule). Below `lg` the form stacks above the run with a bottom rule. Page padding is 20px, 32px from `sm` (640px); vertical padding 24px, 28px at `lg`.

The run and result areas are container-query driven. A step line is a grid: gutter (2rem, 2.5rem at `@xl`), sign column (1rem), content. At `@xl` (36rem) metrics move to the right on the first row and stay right-aligned. At `@3xl` (48rem) role and provider become fixed 6.5rem columns and everything fits one row. Narrower, the summary wraps to row 2 and metrics to row 3.

Rhythm: 6px between step lines, 4px under a hunk header, 16px between iterations and above totals, 20px between form groups, 10px within them, 40px between result sections. Form labels sit in a fixed 7.5rem column beside their control.

## Elevation & Depth

Flat. Depth comes from tonal layering (paper ground, white sheet controls, well for disabled) and hairline rules. The only shadow is on the Select popup, because it floats over content.

### Shadow Vocabulary
- **Overlay** (`box-shadow: 0 8px 24px -8px rgb(31 35 40 / 0.18)`): Select popup only.

### Named Rules
**The Paper Is Flat Rule.** Nothing on the page casts a shadow at rest or on hover. Only overlays that sit above the page get the Overlay shadow.

## Shapes

Small, restrained corners: 6px on controls, buttons and popups; 4px on hunk bands and chips; 1px on score cells. Step lines and code lines are square; they are rows of a document, not containers. Borders are 1px everywhere except the gutter rules (2px; 3px double for failed steps) and the active tab indicator (2px).

## Components

### Buttons
Flat, quiet, keyboard-first.
- **Shape:** Gently rounded (6px), 1px border, 36px tall, 16px horizontal padding, weight 500, 8px icon gap.
- **Primary:** Ink fill and border, Paper text. Holds a 14px Lucide icon (`CornerDownLeft` on run).
- **Hover:** Fill shifts to Soft Ink, 150ms colour transition.
- **Disabled:** Well fill, Strong Rule border, Faint text, not-allowed cursor.
- **Ghost:** Sheet fill, Strong Rule border, Ink text; hover gives a Faint border and Well fill. Used for cancel and, at 28px tall with label text, for copy.

### Chips
- **Style:** 4px radius, 6px horizontal padding, label size, tint fill with its matching ink. Critical = remove, major = warn, minor = well with Muted text. The `json retry` chip uses warn.

### Inputs / Fields
- **Style:** Sheet fill, 1px Strong Rule border, 6px radius, 36px tall (textarea is 5 rows, resizable, 12px by 10px padding).
- **Hover:** Border shifts to Faint.
- **Focus:** Textarea border turns Hunk Blue Ink; every focusable element also gets the global 2px Hunk Blue Ink outline at 2px offset. An open Select trigger keeps a Hunk Blue Ink border.
- **Disabled:** Well fill, Faint text, not-allowed cursor (textarea uses Muted text).
- **Select:** Base UI Select with a `ChevronsUpDown` icon in Muted. Popup is Sheet with the Overlay shadow; it fades and scales from 0.98 over 150ms. Highlighted item is Hunk Blue Tint with Hunk Blue Ink text; the selected item shows a check in a 1rem column.
- **Number field:** 9rem wide group with square minus and plus steppers divided by Rule hairlines; steppers hover to Well with Ink icon.

### Navigation
- **Tabs (generated files):** 36px tall, Muted text, hover and active to Ink, focus shows Hunk Blue Tint. A 2px Ink indicator slides under the active tab (200ms ease-out) on a Rule baseline. Tabs show the file name; the full path is in the hunk below.

### Hunk Header (signature)
The structural heading of the system. `@@ label @@` in Hunk Blue Ink on a Hunk Blue Tint band, 4px radius, 4px by 12px padding. Used for iterations, review, files, each generated file (with the copy button inside, right-aligned) and, without the band, as the task field label.

### Step Line (signature)
A numbered gutter line per agent step. Gutter number in Muted, right-aligned, with a full-height gutter rule: solid 2px Strong Rule when done, dashed 2px Hunk Blue Ink pulsing (1.2s) when running, double 3px Remove Red Ink when failed (role struck through). Sign column: `·` neutral, `›` running, `+` approved, `−` changes requested, `!` error. Reviewer lines take the add or remove tint across the whole row. Metrics read `tokens tok · $cost · latency s`; a missing metric is a Faint `—`. Each new line prints in over 220ms (fade, 4px rise and left-to-right clip reveal).

### Score Ramp (signature)
Ten cells, 6px by 12px, 1px radius, 2px gap. Filled cells (rounded score) take Add or Remove Ink; empty cells are Rule. Followed by `n/10` in weight 600 and an optional `(+n)` delta in the matching ink.

### Totals Row
A 1px Strong Rule over a weight-600 row: run status on the left (Add Ink approved, Remove Ink failed or max iterations), summed metrics on the right.

### New-File Hunk
Generated files render as a new file in a diff: an `@@ path @@` hunk band, then every line numbered in a Muted gutter with a 2px Strong Rule, a `+` in Add Green Ink, and code at 13px. Max height 32rem, scrolls inside.

## Do's and Don'ts

### Do:
- **Do** set every surface in JetBrains Mono at 14px, with tabular numerals and ligatures off.
- **Do** head every section with an `@@ label @@` hunk band in Hunk Blue on Hunk Blue Tint.
- **Do** use a diff tint only to state a fact: add = approved, remove = changes requested or error, hunk = header, warn = retry or major.
- **Do** carry state through form as well as colour: gutter rule solid, dashed or 3px double; signs `+ − › ! ·`; failed roles struck through.
- **Do** put information text in Muted (#656b73) or darker; keep Faint (#9aa0a7) for decoration and disabled states.
- **Do** keep metrics right-aligned and tabular, and show unknown values as unknown or `—`, never as zero.
- **Do** use container queries (`@xl`, `@3xl`) to reflow step lines, not viewport breakpoints.

### Don't:
- **Don't** wrap steps or forms in cards, and don't use a dark code panel: generated code is a paper new-file hunk.
- **Don't** add shadows to anything on the page; the Overlay shadow is for floating popups only.
- **Don't** introduce a second typeface or a display size larger than body.
- **Don't** tint a row for emphasis or decoration.
- **Don't** use radii above 6px.
