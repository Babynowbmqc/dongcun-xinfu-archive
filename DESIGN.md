---
name: "Dongcun Xinfu Shanzhai Chaoshan Opera Troupe"
description: "A bilingual living archive with the clarity of a small exhibition website."
colors:
  paper: "#faf6ee"
  ink: "#261a14"
  muted: "#674f43"
  accent: "#772e3b"
  rule: "#b9a599"
  hover: "#f2e9de"
  selection: "#e4c9b9"
  stage-backing: "#25180d"
  curtain-backing: "#2a2015"
  video-backing: "#231a14"
typography:
  display-zh:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(28px, 3.28vw, 51px)"
    fontWeight: 700
    lineHeight: 1.13
  display-en:
    fontFamily: "Zen Antique, Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(16px, 1.47vw, 24px)"
    fontWeight: 400
    lineHeight: 1.16
  section-heading:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(26px, 2.6vw, 40px)"
    fontWeight: 700
    lineHeight: 1.18
  channel-heading:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(29px, 4vw, 59px)"
    fontWeight: 700
    lineHeight: 1.18
  catalogue-title:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(21px, 2.05vw, 32px)"
    fontWeight: 700
    lineHeight: 1.16
  introduction:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(17px, 1.45vw, 23px)"
    lineHeight: 1.3
  body:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "1rem"
    lineHeight: 1.5
  reading:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(17px, 1.35vw, 20px)"
    lineHeight: 1.65
  navigation:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(14px, 1.3vw, 19px)"
    lineHeight: 1.5
  archive-note:
    fontFamily: "Georgia, Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: ".92rem"
    lineHeight: 1.5
spacing:
  gutter: "clamp(16px, 3.65vw, 68px)"
  media-grid-gap: "clamp(22px, 3vw, 46px)"
  catalogue-padding: ".54em .2em"
  gate-padding: ".65em"
  nested-row-padding: ".85em .65em"
components:
  exhibition-nav:
    textColor: "{colors.ink}"
    typography: "{typography.navigation}"
  language-switch:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
  language-switch-hover:
    textColor: "{colors.accent}"
  stage-reveal:
    backgroundColor: "{colors.stage-backing}"
    width: "100%"
    height: "auto"
  catalogue-row:
    typography: "{typography.catalogue-title}"
    textColor: "{colors.ink}"
    padding: "{spacing.catalogue-padding}"
  catalogue-row-hover:
    backgroundColor: "{colors.hover}"
  exhibition-gate:
    textColor: "{colors.ink}"
    padding: "{spacing.gate-padding}"
  exhibition-gate-hover:
    backgroundColor: "{colors.hover}"
  reader-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  nested-channel-row:
    textColor: "{colors.ink}"
    padding: "{spacing.nested-row-padding}"
  nested-channel-row-hover:
    backgroundColor: "{colors.hover}"
  text-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    typography: "{typography.body}"
  text-toggle-hover:
    textColor: "{colors.ink}"
---

# Design System: Dongcun Xinfu Shanzhai Chaoshan Opera Troupe

## Overview

**Creative North Star: "The Exhibition Wall"**

Set the troupe’s words and work against a quiet, warm paper ground. Ink-brown serif type names the troupe in both languages. Fine rules and numbered rows give the archive the order of an exhibition catalogue.

The archive materials supply the visual texture. The interface stays flat and keeps its ornament outside the photographs, so a stage image reads as documentation and a channel entry reads as a place to go.

**Key Characteristics:**

- Bilingual serif hierarchy on warm paper.
- Fine rules and numbered catalogue rows.
- Original troupe photographs and textiles.

## Colors

### Primary

- **Burnt umber** (`accent`): Catalogue ordinals, arrows, the heading rule and keyboard focus.

### Neutral

- **Warm paper** (`paper`) and **brown ink** (`ink`): The page and channel reader share one ground and one main text color.
- **Weathered ink** (`muted`): Snapshot notes, counts, descriptions and captions.
- **Faded ochre** (`rule`): Thin structural separators; reserve the fabric accent for emphasis and interactive cues.
- **Folded paper** (`hover`): Hover tint on catalogue, external and nested rows; also the backing for contained reader media.
- **Rose paper** (`selection`): Browser text selection, retaining brown ink.
- **Stage dark**, **textile dark**, and **screen dark** (`stage-backing`, `curtain-backing`, `video-backing`): Backings for the hero frame, curtain texture, and embedded video respectively.

## Typography

The masthead pairs the Chinese and English names. Both fonts load locally from WOFF2 files with font-display swap. The Chinese display subset contains only the eight characters of the name. The archive uses system serif faces.

- **Display**: Keep both names visible in the masthead regardless of the selected interface language. Use the `display-zh` and `display-en` roles for the two lines.
- **Headings and catalogue titles**: Bold Georgia-led serif. Catalogue numbers use tabular numerals so they read as a stable column.
- **Introduction and reading**: The introduction tops out at `70ch`. The reader uses the same serif stack, with a more open line-height for archive text and a `72ch` measure; channel descriptions top out at `70ch`.
- **Navigation and notes**: Stay in the serif stack. Give utility text less emphasis through size and color.

## Layout

The exhibition and reader share a centered shell with fluid gutters (`spacing.gutter`) and a `1440px` maximum width. Line up the main sections with the shell edges. Text blocks and nested channel links span the two-column reader; media stays in source order in the grid.

| At or below | Change |
| --- | --- |
| `960px` | Stack both names together, with the links to their right. |
| `760px` | Place navigation above the centered name. Use the full photograph at a 1.49 aspect ratio, omit per-channel counts in the index, and stack the reader and About columns. |

The choice of Exhibition Website and the Introduction First homepage composition are recorded in the [surface brief](.impeccable/surfaces/app-page-tsx.md). The selected mockup governs layout only; the original photograph governs the photographic content.

## Elevation & Depth

The catalogue is flat. Reserve shadow for the frame of the puppet theatre and the inner seams of the cloth.

## Shapes

Use square-cornered image frames, straight rules (`1px`), edge-aligned rows and unfilled line arrows. The hero clips the curtain and uses `object-fit: cover`; reader photos and native video use `contain` instead. Keyboard focus uses a `2px` accent outline with a `3px` offset; catalogue rows inset it (`-2px`) to keep it inside their ruled bounds.

## Components

- **Exhibition navigation** The masthead holds a single bilingual title. Navigation links are at least 44px tall.
- **Language switch**: A transparent `EN / 中` button uses bold for the current language and the fabric accent on hover. The same control appears in the reader. It is at least `44px` tall and `62px` wide.
- **Stage reveal** The photographed textile gathers from the middle over 2.11s. The hem follows the top rail. The two sides remain in the frame. The control below the photograph skips or replays the opening. Deep links and reduced motion bypass it. See app/Stage.tsx for timing and app/cloth.ts for the pleats.
- **Catalogue row and external gate**: The catalogue is a full-width link (`52px` minimum height) with a two-digit ordinal, channel title, optional block count and right arrow. Hover and keyboard focus tint the catalogue row. Are.na and Instagram gates pair plain titles with diagonal outgoing arrows; they tint on hover and use the standard focus ring.
- **Channel reader**: A full-screen native dialog on the same paper, with a sticky ruled bar, return and language controls, and no opening transition. Opening a channel focuses the heading; returning restores focus to the appropriate parent link or catalogue row. Nested channels use a full-width ruled text link with a muted label and right arrow. Archive text and file/source controls use underlined accent text rather than filled buttons.

### Archive image provenance

These existing troupe assets remain unmodified. The stage renders the folds on a canvas with the photograph behind it.

| Asset | Use |
| --- | --- |
| [`public/arena/371.jpg`](public/arena/371.jpg) | Original puppet-stage photograph in the introduction. |
| [`public/arena/bed-stage.jpg`](public/arena/bed-stage.jpg) | Original bed-stage photograph in About. |
| [`public/textures/01.png`](public/textures/01.png) | Original fabric on the curtains and page edges. |
| [`public/textures/02.png`](public/textures/02.png) | Narrow fabric above About. |

Channel media comes from the archive data, in archive order. The archive imagery and textiles are cultural materials, not part of the code’s MIT license; see [README.md](README.md#license-and-cultural-materials).

## Do's and Don'ts

- Do use the same warm ground, serif hierarchy and fine rules in the exhibition and channel reader.
- Do keep the archive in source order and use ordinary text links for navigation.
- Do keep stage motion clipped to the photograph and remove it for reduced motion.
- Don't substitute generated or stock imagery for the troupe’s original materials.
- Don't add decorative treatments to the photographs or floating card chrome to the catalogue.
