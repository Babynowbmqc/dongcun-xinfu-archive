import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { allChannels, photoWriting } from '../app/archive-editions.ts';
import snapshot from '../app/arena-data.json' with { type: 'json' };
import { instagramMessageHeight, instagramPost, normalizeArchiveSource, paragraphInstagramPosts, plainPostLabel, remarkArchiveFormatting } from '../app/post-format.ts';

const render = (value) => renderToStaticMarkup(createElement(Markdown, {
  skipHtml: true,
  remarkPlugins: [remarkGfm, remarkArchiveFormatting],
}, normalizeArchiveSource(value)));

test('recognizes both supplied reels and removes tracking from embed URLs', () => {
  assert.deepEqual(instagramPost('https://www.instagram.com/reel/Db5qUc0CgN3/?exln=ODNjeWpyNzZjbDVv'), {
    url: 'https://www.instagram.com/reel/Db5qUc0CgN3/',
    embedUrl: 'https://www.instagram.com/reel/Db5qUc0CgN3/embed/',
    id: 'Db5qUc0CgN3',
  });
  assert.equal(instagramPost('https://www.instagram.com/reel/DcOWnDWywS9/?xtok=enIzNXc2NHM4dHZp').embedUrl,
    'https://www.instagram.com/reel/DcOWnDWywS9/embed/');
  assert.equal(instagramPost('https://instagram.com/p/photo_1-2/').id, 'photo_1-2');
  assert.equal(instagramPost('http://m.instagram.com/tv/video1/').url, 'https://www.instagram.com/tv/video1/');
});

test('never embeds profiles, lookalike hosts, credentials, or unsafe URLs', () => {
  for (const value of [
    'https://www.instagram.com/dongcunxinfu/', 'https://instagram.com.evil.example/reel/abc/',
    'https://evil.example/instagram.com/reel/abc/', 'javascript:alert(1)',
    'https://instagram.com@evil.example/reel/abc/', 'https://name:pass@instagram.com/reel/abc/',
    'https://instagram.com:444/reel/abc/', 'https://instagram.com/reel/abc/extra/',
    '//www.instagram.com/reel/abc/', 'not a URL',
  ]) assert.equal(instagramPost(value), null, value);
});

test('finds Markdown and autolinked Instagram posts in a paragraph without duplicating a preview', () => {
  const anchor = (href) => ({ type: 'element', tagName: 'a', properties: { href } });
  const node = { type: 'element', tagName: 'p', children: [
    anchor('https://www.instagram.com/reel/Db5qUc0CgN3/?a=1'),
    { type: 'element', tagName: 'strong', children: [anchor('https://instagram.com/reel/Db5qUc0CgN3/')] },
    anchor('https://www.instagram.com/reel/DcOWnDWywS9/'),
    anchor('https://www.instagram.com/dongcunxinfu/'),
  ] };
  assert.deepEqual(paragraphInstagramPosts(node).map(({ id }) => id), ['Db5qUc0CgN3', 'DcOWnDWywS9']);
  assert.deepEqual(paragraphInstagramPosts(), []);
});

test('accepts Instagram sizing messages without trusting malformed or unbounded sizes', () => {
  assert.equal(instagramMessageHeight('{"type":"MEASURE","details":{"height":883}}'), 883);
  assert.equal(instagramMessageHeight({ type: 'MEASURE', details: { height: 601.2 } }), 602);
  assert.equal(instagramMessageHeight({ type: 'MEASURE', details: { height: 1e9 } }), 2000);
  for (const data of [null, 'invalid JSON', { type: 'LOADING' }, { type: 'MEASURE', details: { height: '883' } },
    { type: 'MEASURE', details: { height: -1 } }, { type: 'MEASURE', details: { height: Infinity } }]) {
    assert.equal(instagramMessageHeight(data), null);
  }
});

test('both Recess entries show one language, all three points and both Play links', () => {
  for (const slug of ['s4h5myklzqk', 'mfa-djprgebbyk0']) {
    const post = allChannels.get(slug).blocks.find(({ id }) => id === 52858538);
    const zh = render(post.text.zh);
    const en = render(post.text.en);
    assert.match(zh, /山寨MFA学校公开的课间游戏和仪式/);
    assert.match(zh, /你什么时候发现自己的身体的？/);
    assert.equal(zh.match(/<li[ >]/g).length, 3);
    assert.match(zh, /第一章《山寨 MFA》[\s\S]*第二章《东村》/);
    assert.doesNotMatch(zh, /The Long break|For zhuyan|The games and rituals|Play I/);
    assert.match(en, /1\. The games and rituals that take place during the breaks at Shanzhai MFA School/);
    assert.match(en, /3\. “When did you first become aware of your own body\?”/);
    assert.match(en, /Play I, Shanzhai MFA:[\s\S]*Play II,\s+East Village:/);
    assert.doesNotMatch(en, /\p{Script=Han}/u);
    for (const html of [zh, en]) {
      assert.deepEqual([...html.matchAll(/href="https:\/\/www\.instagram\.com\/reel\/([^/]+)\//g)].map(m => m[1]),
        ['Db5qUc0CgN3', 'DcOWnDWywS9']);
      assert.doesNotMatch(html, /\d\\\.|\[https:/);
    }
  }
});

test('renders lists, headings, emphasis, and bare links without enabling source HTML', () => {
  const html = render('# Heading\n\n**Bold** and *emphasis*.\n\n1. First\n2. Second\n\nhttps://example.com/\n\n<script>alert(1)</script>\n\n[Unsafe](javascript:alert(1))');
  assert.match(html, /<h1>Heading<\/h1>/);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.match(html, /<em>emphasis<\/em>/);
  assert.match(html, /<ol>[\s\S]*<li[^>]*>First<\/li>[\s\S]*<li[^>]*>Second<\/li>/);
  assert.match(html, /href="https:\/\/example\.com\/"/);
  assert.doesNotMatch(html, /<script|href="javascript:/);
});

test('cleans imported emphasis artifacts while preserving code, escapes, and non-Markdown backslashes', () => {
  assert.match(render('** Padded bold **'), /<strong>Padded bold<\/strong>/);
  assert.equal(render('Unmatched ending**'), '<p>Unmatched ending</p>');
  assert.equal(render('**Unmatched beginning'), '<p>Unmatched beginning</p>');
  assert.doesNotMatch(render('Words ** ** ** ** ** **'), /\*/);
  assert.equal(render('`2**3`'), '<p><code>2**3</code></p>');
  assert.equal(render('\\*\\*literal\\*\\*'), '<p>**literal**</p>');
  assert.match(render('海盗\\盗版 and C:\\archive\\photos'), /海盗\\盗版 and C:\\archive\\photos/);
  assert.match(render('不__________________'), /不__________________/);
});

test('shows writing in both editions without promoting photo captions or credits to prose', () => {
  const photo = (slug, id) => allChannels.get(slug).blocks.find(block => block.id === id);
  for (const id of [39521788, 41792206, 41792205, 38275313, 38275305]) {
    const block = photo('essrtdg7kr8', id);
    for (const language of ['zh', 'en']) {
      assert.ok(block.description[language]);
      assert.equal(photoWriting(block)?.[language], block.description[language]);
    }
  }
  assert.equal(photoWriting(photo('brj8guwity0', 42841552)), undefined);
  assert.equal(photoWriting(photo('dash-fezvn9_hysq', 37916035)), undefined);
});

test('treats tab-indented prose as paragraphs, not horizontally scrolling code blocks', () => {
  const html = render('第一段\n\n\t我们一直在道歉和道谢\n\n\t上海披了一层西方的皮');
  assert.doesNotMatch(html, /<pre|<code/);
  assert.match(html, /<p>我们一直在道歉和道谢<\/p>/);
  const diary = allChannels.get('xjvmz46qdlu').blocks.find(({ id }) => id === 49880204);
  assert.doesNotMatch(render(diary.text.zh), /<pre/);
});

test('keeps the original numerals of non-sequential ordered lists', () => {
  assert.match(render('1. 第一项\n3. 第三项'), /<li value="1">第一项<\/li>[\s\S]*<li value="3">第三项<\/li>/);
  assert.match(render('4) Four\n2) Two'), /<li value="4">Four<\/li>\s*<li value="2">Two<\/li>/);
  assert.equal(render('- One'), '<ul>\n<li>One</li>\n</ul>');
  const letter = allChannels.get('dongcun-xinfu-experimental-theatre').blocks.find(({ id }) => id === 42847739);
  for (const language of ['zh', 'en']) {
    assert.deepEqual([...render(letter.text[language]).matchAll(/<li value="(\d+)">/g)].map(m => m[1]), ['1', '2', '3']);
  }
});

test('unnests quote emphasis and removes mixed star artifacts', () => {
  assert.equal(render('**“**老嬷去哪里了？**”**孩子问我。'), '<p>“<strong>老嬷去哪里了？</strong>”孩子问我。</p>');
  assert.equal(render('分隔 * * * * * 线'), '<p>分隔 线</p>');
  assert.match(render('a *emphasis* and 2 * 3'), /<em>emphasis<\/em> and 2 \* 3/);
  const stage = allChannels.get('essrtdg7kr8').blocks.find(({ id }) => id === 39519793);
  assert.doesNotMatch(render(stage.text.zh), /<strong>(?:(?!<\/strong>)[\s\S])*<strong>/);
  for (const id of [42847907, 42847778]) {
    const post = allChannels.get('dongcun-xinfu-experimental-theatre').blocks.find(block => block.id === id);
    for (const language of ['zh', 'en']) assert.doesNotMatch(render(post.text[language]), /\*/);
  }
});

test('keeps padding outside repaired emphasis instead of eating word spaces', () => {
  assert.equal(render('**30 **years ago'), '<p><strong>30</strong> years ago</p>');
});

test('keeps outline labels readable without altering their wording', () => {
  assert.equal(plainPostLabel('## **A heading**'), 'A heading');
  assert.equal(plainPostLabel('1\\. A first item'), '1. A first item');
  assert.equal(plainPostLabel('[Play I](https://example.com/)'), 'Play I');
  assert.equal(plainPostLabel('海盗\\盗版'), '海盗\\盗版');
});

test('renders every localized post without mutating the archive', () => {
  const data = JSON.parse(readFileSync(new URL('../app/arena-data.json', import.meta.url), 'utf8'));
  const channels = [...data.channels, ...Object.values(data.nestedChannels)];
  assert.ok(channels.length > 0);
  for (const channel of channels) {
    const blocks = allChannels.get(channel.slug).blocks;
    assert.deepEqual(blocks.map(b => b.id), channel.blocks.map(b => b.id));
    for (const block of blocks.filter(({ type }) => type === 'Text')) {
      for (const language of ['zh', 'en']) {
        const value = block.text?.[language];
        assert.ok(value, `${channel.slug}/${block.id}/${language}`);
        const html = render(value);
        assert.ok(html.length > 0, `${channel.slug}/${block.id}/${language}`);
        assert.doesNotMatch(html, /\d\\\.|<script|href="javascript:|<pre/);
      }
    }
  }
  assert.deepEqual(snapshot, data);
});
