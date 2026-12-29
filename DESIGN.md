---
name: "Dongcun Xinfu Shanzhai Chaoshan Opera Troupe"
description: "A bilingual living archive with the clarity of a small exhibition website."
colors:
  paper: "#faf6f0"
  ink: "#291e18"
  muted: "#70594c"
  accent: "#913622"
  rule: "#d4c6b9"
  hover: "#f0e6dc"
  selection: "#e4c9b9"
  stage-backing: "#25180d"
  curtain-backing: "#2a2015"
  video-backing: "#231a14"
typography:
  display-zh:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(36px, min(4.45vw, 7svh), 68px)"
    fontWeight: 700
    lineHeight: 1.15
  mobile-display-zh:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "clamp(26px, 7.65vw, 44px)"
    fontWeight: 700
    lineHeight: 1.15
  display-en:
    fontFamily: "Zen Antique, Georgia, serif"
    fontSize: "clamp(20px, 1.85vw, 29px)"
    fontWeight: 400
    lineHeight: 1.3
  section-heading:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(32px, 3.2vw, 48px)"
    fontWeight: 400
    lineHeight: 1.25
  channel-heading:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(32px, 3vw, 46px)"
    fontWeight: 400
    lineHeight: 1.25
  heading-zh:
    fontFamily: "Georgia, Songti SC, Noto Serif CJK SC, Source Han Serif SC, SimSun, serif"
    fontSize: "clamp(26px, 2.5vw, 38px)"
    fontWeight: 400
    lineHeight: 1.4
  catalogue-title:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(21px, 1.82vw, 28px)"
    fontWeight: 400
    lineHeight: 1.3
  catalogue-title-zh:
    fontFamily: "Georgia, Songti SC, Noto Serif CJK SC, Source Han Serif SC, SimSun, serif"
    fontSize: "clamp(19px, 1.6vw, 24px)"
    fontWeight: 400
    lineHeight: 1.5
  introduction:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(17px, 1.32vw, 20px)"
    lineHeight: 1.5
  body:
    fontFamily: "Georgia, Songti SC, Noto Serif CJK SC, Source Han Serif SC, SimSun, serif"
    fontSize: "1rem"
    lineHeight: 1.5
  reading:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(17px, 1.25vw, 18px)"
    lineHeight: 1.76
  reading-zh:
    fontFamily: "Georgia, Songti SC, Noto Serif CJK SC, Source Han Serif SC, SimSun, serif"
    fontSize: "clamp(17px, 1.32vw, 19px)"
    lineHeight: 1.85
  navigation:
    fontFamily: "Georgia, Songti SC, SimSun, serif"
    fontSize: ".94rem"
    lineHeight: 1.55
  external-link:
    fontFamily: "Georgia, Songti SC, SimSun, serif"
    fontSize: ".96rem"
    lineHeight: 1.5
  archive-note:
    fontFamily: "Georgia, Songti SC, SimSun, serif"
    fontSize: ".9rem"
    lineHeight: 1.5
  reader-section:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(21px, 1.8vw, 27px)"
    lineHeight: 1.4
  contents-ordinal:
    fontFamily: "Georgia, serif"
    fontSize: ".84rem"
    lineHeight: 1.4
spacing:
  gutter: "clamp(20px, 6.25vw, 104px)"
  media-grid-gap: "clamp(22px, 3vw, 46px)"
  catalogue-padding: ".73em 0"
  nested-row-padding: "1em 0"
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
    height: "clamp(min(29vw, 480px), 52svh, min(35vw, 560px))"
  opening-curtain:
    backgroundColor: "{colors.curtain-backing}"
    width: "100vw"
    height: "100dvh"
  catalogue-row:
    typography: "{typography.catalogue-title}"
    textColor: "{colors.ink}"
    padding: "{spacing.catalogue-padding}"
  catalogue-row-hover:
    textColor: "{colors.accent}"
  exhibition-gate:
    textColor: "{colors.ink}"
    typography: "{typography.external-link}"
  exhibition-gate-hover:
    textColor: "{colors.accent}"
  reader-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  nested-channel-row:
    textColor: "{colors.ink}"
    padding: "{spacing.nested-row-padding}"
  nested-channel-row-hover:
    textColor: "{colors.accent}"
  text-link:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    typography: "{typography.body}"
  text-link-hover:
    textColor: "{colors.ink}"
---

# Design System: Dongcun Xinfu Shanzhai Chaoshan Opera Troupe

## Overview

**Creative North Star: "The Troupe Programme"**

Set the troupe’s words and work against a quiet, warm paper ground. Ink-brown serif type names the troupe in both languages. Fine rules and numbered rows give the archive the order of an exhibition catalogue.

The archive materials supply the visual texture. The interface stays flat and keeps its ornament outside the photographs, so a stage image reads as documentation and a channel entry reads as a place to go.

**Key Characteristics:**

- Bilingual serif hierarchy on warm paper.
- Fine rules and numbered catalogue rows.
- Original troupe photographs and textiles.

## Colors

### Primary

- **Burnt umber** (`accent`): Catalogue ordinals, active links and keyboard focus. The four-character mark uses vermilion (`#a13223`).

### Neutral

- **Warm paper** (`paper`) and **brown ink** (`ink`): The page and channel reader share one ground and one main text color.
- **Weathered ink** (`muted`): Snapshot notes, counts, descriptions and captions.
- **Faded ochre** (`rule`): Thin structural separators; reserve burnt umber for emphasis and interactive cues.
- **Folded paper** (`hover`): Backing for contained reader media and code.
- **Rose paper** (`selection`): Browser text selection, retaining brown ink.
- **Stage dark**, **textile dark**, and **screen dark** (`stage-backing`, `curtain-backing`, `video-backing`): Backings for the hero frame, curtain texture, and embedded video respectively.

## Typography

The masthead pairs a bold Chinese line above a regular English line. Zen Antique and Noto Serif SC are served locally as WOFF2 with `font-display: swap`: Zen Antique is the Latin subset and Noto Serif SC is the eight-character troupe-name subset. System serif fallbacks serve other glyphs. Both font distributions have SIL Open Font License notices in `public/fonts/`.

- **Display**: Center the two names in the same order in both languages. Space the Chinese line at `.14em` (`.1em` on phones) and keep the English line smaller. Use italics for the short English introduction, index heading, contents heading and ordinals.
- **Headings and catalogue titles**: Use regular serif type. The small, tabular red numbers sit outside the title column. Keep full titles readable over multiple lines.
- **Reading**: Limit prose to `68ch` and channel descriptions to `70ch`. Use 17–18px English text and 17–19px Chinese text, with more leading for Chinese.
- **Navigation and notes**: Keep control labels upright. The language control and navigation remain at least `44px` tall.

## Layout

The exhibition and reader share a centered shell with fluid gutters (`spacing.gutter`) and a `1440px` maximum width. The homepage follows the introduction-first sequence: centered bilingual names and introduction, original stage photograph, then the catalogue. In the catalogue the heading and rehearsal image stay in the left margin as the entries scroll on the right. Are.na and Instagram sit in the footer beside the bilingual colophon.

The reader pairs a sticky contents rail with the archive when it has multiple named text or media entries. Consecutive photographs share a two-column layout without becoming named sections; text, other media and nested channels span the reading column. All blocks remain in source order.

| At or below | Change |
| --- | --- |
| `1024px` | Use a `2.25` stage ratio and stack footer links. |
| `800px` | Use a `1.8` stage ratio, omit the rehearsal image and stack the catalogue and About layout. Use an expandable contents bar and compact previous/next arrows in the reader. Jump offsets follow the measured header height. |
| `600px` | Use a taller `1.18` stage crop at `center 78%`, constrained in landscape. Stack archive notes, footer and reader media. |
| `380px` | Shorten About and Return visually, keeping their accessible labels. |

The choice of Exhibition Website and the Introduction First homepage composition are recorded in the [surface brief](.impeccable/surfaces/app-page-tsx.md). The selected mockup governs layout only; the original photograph governs the photographic content.

The homepage now contains the brief introduction and catalogue, not the long About section. `/about` preserves the original introduction and bed-stage photograph in the established two-column layout, stacked on phones. It shares navigation, language selection, external links and footer with the archive. The About heading receives focus on arrival; Return to the archive leads to `/#archive` without an opening animation.

## Elevation & Depth

There are no box shadows. The full-screen reader changes planes with a paper surface and a sticky header, not with card lift. The original textile briefly covers the viewport and parts to reveal the exhibition, without moving the page beneath it.

## Shapes

Use square-cornered image frames, straight rules (`1px`), edge-aligned rows and unfilled line arrows. Keep one fine rule below each catalogue row and nested link, at the reader navigation boundary and above the footer. Separate prose and photographs with whitespace, not per-block rules. Nested links own only their bottom rule, avoiding doubled boundaries. The opening clips the textile halves to the viewport. The hero uses `object-fit: cover`; reader photos and native video use `contain` instead. Keyboard focus uses a `2px` accent outline with a `3px` offset; contents links inset it to avoid clipping in the scrolling rail.

## Components

- **Exhibition navigation**: The original four-character typographic mark in `public/favicon.svg` reads 东村新妇 down the right column then the left. It links home beside plain text links to the archive and `/about`. This is a site mark, not an archival stamp. The current page has a persistent accent underline and `aria-current="page"`; other links underline on hover. Navigation links are at least `44px` tall.
- **Language switch**: A transparent `EN / 中` button uses bold for the current language and burnt umber on hover. The same control appears in the reader. It is at least `44px` tall and `62px` wide.
- **Opening curtain**: Two halves of the original textile cover the viewport. Each half uses twelve continuous image slices that gather toward the outer edge, compressing into folds rather than sliding as a rigid sheet. After `.25s`, the folds gather over `1.1s` with `cubic-bezier(.45, 0, .2, 1)`; the compressed bundles then clear the edges. A subtle static inset shade gives each fold depth; only transforms animate. The opening disappears by `1.6s`, with no skip control or pointer interception. Reduced motion and direct archive/section links omit the opening. Eligibility is determined after hydration, before rendering the curtain, so slow deep-link loads and failed JavaScript leave the exhibition visible. It never repeats while navigating archives.
- **Catalogue row and external gate**: The catalogue is a full-width link (`52px` minimum height) with a small italic ordinal, regular channel title and right arrow. Hover and keyboard focus turn the text red and move the arrow slightly, except under reduced motion. Are.na and Instagram use inline diagonal arrows in the shared footer.
- **Channel reader**: A full-screen native dialog on the same paper, with a sticky ruled bar, return and language controls, and no opening transition. Opening a channel focuses the heading; returning restores focus to the appropriate parent link or catalogue row. Omit block counts and explanatory labels. Nested channels use their title and a right arrow. Archive text and file/source controls use underlined accent text rather than filled buttons. Text headings appear only when the original title adds information rather than repeating the start of the prose.
- **Post text**: Show complete posts without expand/collapse controls. Render Markdown lists, emphasis, headings and links, including escaped punctuation, rather than exposing source syntax. Keep the archived wording and data unchanged; repair imported emphasis artifacts only for display. Do not execute source HTML. Markdown headings stay below the channel title in the document hierarchy.
- **Instagram previews**: Embed linked public reels/posts after the paragraph that references them, keeping the original reference order. Use lazy, isolated Instagram iframes with their own measured height and a maximum `540px` width. Accept sizing messages only from the matching Instagram frame. Always retain a direct Instagram link, including when embedding is blocked or a post is unavailable; do not substitute imagery or require API credentials.
- **Reader contents**: Numbered links follow named text and media entries in source order, excluding photographs and generic placeholder labels. The rail appears only when there is more than one such entry. Clicking focuses and scrolls to the entry without changing channel history. Their URLs retain the channel path and a `section` fragment parameter, so new tabs and shared links open the same entry. Existing photograph-group fragment targets remain valid, without giving photographs a named section or contents entry. Only contents labels are shortened; distinct original text titles stay complete in the reader. Scrolling marks the current link with `aria-current="location"`, accent text and an underlined ordinal. Long contents lists scroll independently; on phones, selecting an entry closes the list.
- **Photographs**: Combine only consecutive image blocks for layout, without a section, heading, count, divider or contents entry. Do not display individual photograph names or captions; retain image alternative text. When a photograph's description holds original long-form writing rather than a caption, present it as archive prose below the image. No dates are inferred from filenames or Are.na upload timestamps.
- **Adjacent archives**: Previous and next links appear in the sticky reader bar and below the archive. The bar version shows truncated adjacent titles on wide screens, shows just the arrows on phones, and disappears entirely when a channel has no siblings; the bottom version always shows the adjacent titles. They follow original channel order; nested channels use siblings in their parent. Missing neighbors are unavailable, not wrapped. Switching siblings replaces the current reader history entry, so Return still reaches the parent or catalogue.

### Archive image provenance

The prototype introduces no generated or substitute photography. These existing assets are from the troupe archive and remain unmodified; cropping and curtain motion happen in CSS:

| Asset | Use |
| --- | --- |
| [`public/arena/371.jpg`](public/arena/371.jpg) | Original puppet-stage photograph in the introduction. |
| [`public/arena/rehearsal.jpg`](public/arena/rehearsal.jpg) | Original rehearsal photograph beside the wide catalogue. |
| [`public/arena/bed-stage.jpg`](public/arena/bed-stage.jpg) | Original bed-stage photograph in About. |
| [`public/textures/01.png`](public/textures/01.png) | Original troupe textile on both curtain panels. |

Channel media comes from the archive data, in archive order. The archive imagery and textiles are cultural materials, not part of the code’s MIT license; see [README.md](README.md#license-and-cultural-materials).

## Do's and Don'ts

- Do use the same warm ground, serif hierarchy and fine rules in the exhibition and channel reader.
- Do keep the archive in source order and use ordinary text links for navigation.
- Do keep the short automatic opening clipped to the viewport and omit it for reduced motion and direct archive links.
- Don't substitute generated or stock imagery for the troupe’s original materials.
- Don't add decorative treatments to the photographs or floating card chrome to the catalogue.
