---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/globals.css", "app/site.tsx", "app/archive-outline.ts", "app/post-text.tsx", "app/post-format.ts"]
---

# Archive homepage and channel reader

Mode: experience. Help a first-time visitor recognize the troupe and open its archive, then read and return without losing their place. The approved Introduction First composition is `.impeccable/mocks/decision/canon.png` (local design artifact). It governs the layout, not the photographic pixels.

## Direction contract

**THESIS:** Give the work the clarity of an exhibition wall: name the troupe, show the original stage photograph, then open straight into the catalogue.

**OWN-WORLD:** A troupe programme on warm paper. A vermilion typographic mark and restrained ink-brown serif text frame the material. Keep decorative treatment out of the photographs.

**TYPE:** Center the two troupe names, with a spaced Chinese line and smaller English line. Use regular-weight titles and small italic catalogue numerals. Reading text runs 17–18px in English and 17–19px in Chinese. About remains a separate bilingual `/about` page.

**STORY:** The visitor reads the bilingual name, learns what the troupe does, and reaches Recess · Dongcun directly. The channel reader carries the same typography and rules.

**READER:** Preserve source order. Consecutive photographs share a layout grid without named sections, counts, dividers, contents entries or individual captions. Text and photographs are separated by whitespace; do not repeat the start of a text block as a heading. Omit block counts and redundant explanatory labels. Show posts in full with Markdown formatting, no Read more controls, and no raw HTML execution. Linked Instagram reels/posts receive lazy, responsive previews beside their original references, with direct-link fallbacks. Do not rewrite original wording or the archive snapshot. When multiple named text or media entries exist, a sticky left contents rail becomes an expandable current-entry bar at 800px. Jumps do not alter channel history; scrolling highlights the current entry. Existing fragment targets remain valid, including photograph targets. Previous/next controls follow source order without wrapping, with sibling navigation scoped to the parent.

**FIRST VIEWPORT:** A compact seal and navigation, centered bilingual introduction, panoramic crop of `371.jpg`, then the archive heading and first linked row. On wide screens the heading and `rehearsal.jpg` stay beside the index; below 801px the heading sits directly above the rows without the extra picture. On phones the stage photograph uses a taller crop. The original full-screen textile gathers from its centre into side folds in about 1.6 seconds, without a skip control, and is omitted for reduced motion and direct archive links. The images themselves are unmodified.

**FORM:** Exhibition Website, conventional alternative selected by the user; Introduction First layout. seed:cef2207a0a0153ef.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
