# Dongcun Xinfu Shanzhai Chaoshan Opera Troupe

The bilingual living-archive website of **Dongcun Xinfu Shanzhai Chaoshan Opera Troupe / 东村新妇山寨剧团**.

Live site: [dongcun-xinfu.popoqst.chatgpt.site](https://dongcun-xinfu.popoqst.chatgpt.site)

This project rebuilds the troupe’s public Are.na archive as a standalone Chinese–English website while preserving the original channel and block order. It includes a one-click language switch, an animated stage entrance, and a visual system drawn from the troupe’s photographs and textile materials.

## 本地运行 / Local development

Requirements:

- Node.js 22.13 or newer
- pnpm

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` in a browser.

Before submitting changes:

```bash
pnpm build
```

## 项目结构 / Project structure

- `app/page.tsx` — main archive interface and bilingual interactions
- `app/about/` — independent bilingual About page with the original bed-stage photograph
- `app/site.tsx` — shared language selection, navigation, footer and external links
- `app/archive-outline.ts` — source-order photograph groups and contents labels
- `app/archive-editions.ts` — per-language reading editions for archive text imported with both languages in one field
- `app/post-text.tsx` — complete Markdown posts and responsive Instagram previews
- `app/post-format.ts` — display-only formatting cleanup and Instagram URL validation
- `app/globals.css` — layout, responsive design, animation, and visual system
- `app/arena-data.json` — bilingual snapshot of the public Are.na archive
- `public/arena/` — troupe photographs used by the interface
- `public/textures/` — original textile materials
- `scripts/sync_arena.py` — archive synchronization helper

## 档案阅读 / Archive reader

Consecutive photographs appear as a group without individual names or captions. Some photo descriptions contain essays, diary entries or event programs. After a sync, add those block IDs to `photoWritingIds` in `app/archive-editions.ts` to show the writing in both languages.

Text, other media and nested channels retain their original positions. A sticky contents list supports section jumps and highlights the current section; on mobile it becomes an expandable bar. No activity timeline is inferred from Are.na upload dates.

Contents links can open in new tabs or be shared: the fragment retains the channel path and a `section` parameter. Contents labels may be shortened, but original text titles remain complete in the reader.

Posts display in full, without Read more controls. Markdown numbering, lists, emphasis, headings and links render as formatted text. The renderer removes imported emphasis artifacts without rewriting the archive snapshot or enabling raw HTML.

Some imported blocks hold a Chinese original and an English version in the same field. `app/archive-editions.ts` presents them as separate Chinese and English reading versions, with working translations in `data/reading-translations.ts` and `data/yunlin-letter.ts`; the Are.na snapshot stays unchanged.

Public Instagram reel/post links include lazy previews with responsive heights. Their original labels and order remain intact, with a direct Instagram link available if the preview is blocked or unavailable. Instagram controls the availability and contents of these external embeds.

Previous/next controls follow the original channel order and show adjacent titles at the end of each archive. Nested channels use siblings within their parent. Switching archives keeps Return pointing to the catalogue or parent, rather than accumulating sibling visits.

The original full-screen textile gathers from the centre into side folds in a roughly 1.6-second automatic theatre opening, without a skip control. It is omitted for reduced motion and direct archive links, and does not repeat during archive navigation.

About the troupe lives at `/about`. Both pages share the four-character typographic mark, language selection and footer links. The homepage pairs the original stage photograph with a centered bilingual introduction. On wide screens the archive heading and the troupe’s rehearsal photograph stay beside the catalogue; smaller screens go straight from the heading to the entries.

Run the archive grouping and post-formatting regression tests with:

```bash
node --experimental-strip-types --test scripts/archive-outline.test.mjs scripts/post-format.test.mjs
```

## 参与修改 / Contributing

Suggestions, accessibility improvements, translation corrections, responsive refinements, and visual polish are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), create a branch, and submit a Pull Request rather than pushing directly to `main`.

## License and cultural materials

The website’s source code is released under the [MIT License](LICENSE).

The MIT License does **not** cover archive writing, translations, photographs, video, audio, artworks, performance documentation, the troupe’s name or identity, or the textile images `01.png` and `02.png`. Those materials remain the property of Dongcun Xinfu, their respective authors, performers, photographers, and contributors. They may be used inside contributions to this website, but may not be reused elsewhere without permission.

---

本网站代码以 MIT 协议开源。档案文字、翻译、照片、影像、声音、作品、演出记录、剧团名称与身份，以及 `01.png`、`02.png` 布料图片不包含在 MIT 授权中，版权归东村新妇及相应作者、表演者、摄影者和贡献者所有。它们可以在本网站的协作修改中继续使用，但未经许可不得挪作他用。
