import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { adjacentChannels, groupArchiveBlocks, outlineLabel, textHeading } from '../app/archive-outline.ts';

const block = (id, type) => ({ id, type, title: { en: '', zh: '' }, ...(type === 'Image' ? { image: {} } : {}) });

test('groups only consecutive photographs without changing order', () => {
  const blocks = [block(1, 'Text'), block(2, 'Image'), block(3, 'Image'), block(4, 'Channel'), block(5, 'Image')];
  const groups = groupArchiveBlocks(blocks, 'archive');
  assert.deepEqual(groups.map(({ blocks }) => blocks.map(({ id }) => id)), [[1], [2, 3], [4], [5]]);
  assert.deepEqual(groups.map(({ photos }) => photos), [false, true, false, true]);
});

test('handles empty channels, missing images, and duplicate block IDs', () => {
  assert.deepEqual(groupArchiveBlocks([], 'empty'), []);
  const blocks = [block(1, 'Text'), block(1, 'Text'), { id: 2, type: 'Image', title: { en: '', zh: '' } }];
  const groups = groupArchiveBlocks(blocks, 'archive');
  assert.equal(new Set(groups.map(({ id }) => id)).size, 3);
  assert.equal(groups[2].photos, false);
});

test('uses localized titles or the first nonempty line of archive text', () => {
  assert.equal(outlineLabel({ ...block(1, 'Text'), title: { en: 'Diary', zh: '日记' } }, 'zh'), '日记');
  assert.equal(outlineLabel({ ...block(1, 'Text'), text: { en: '\n\nChapter one\nBody', zh: '第一章' } }, 'en'), 'Chapter one');
  assert.equal(outlineLabel({ ...block(1, 'Text'), title: { en: '', zh: '原文' } }, 'en'), '原文');
  assert.equal(outlineLabel({ ...block(1, 'Text'), text: { en: '🐛'.repeat(70), zh: '' } }, 'en'), `${'🐛'.repeat(64)}…`);
});

test('preserves every block in every real archive channel', () => {
  const data = JSON.parse(readFileSync(new URL('../app/arena-data.json', import.meta.url), 'utf8'));
  for (const channel of [...data.channels, ...Object.values(data.nestedChannels)]) {
    const groups = groupArchiveBlocks(channel.blocks, channel.slug);
    assert.deepEqual(groups.flatMap(({ blocks }) => blocks), channel.blocks, channel.slug);
    assert.equal(new Set(groups.map(({ id }) => id)).size, groups.length, channel.slug);
  }
});

test('shows only text titles that add information beyond the body', () => {
  const text = (title, body) => ({ ...block(1, 'Text'), title: { en: title, zh: '' }, text: { en: body, zh: '' } });
  assert.equal(textHeading(text('', 'An untitled diary entry.'), 'en'), '');
  assert.equal(textHeading(text('A diary entry', 'A diary entry\ncontinues here.'), 'en'), '');
  assert.equal(textHeading(text('A diary entry…', 'A diary entry continues here.'), 'en'), '');
  assert.equal(textHeading(text('A diary entry...', 'A diary entry continues here.'), 'en'), '');
  assert.equal(textHeading(text('A diary entry', 'A diary\nentry continues here.'), 'en'), '');
  assert.equal(textHeading(text('Chapter I', 'The troupe arrived at the village.'), 'en'), 'Chapter I');
  assert.equal(textHeading(text('### **山寨简介**', '从东村出发。'), 'en'), '山寨简介');
  assert.equal(textHeading(text('# **Chapter I**', 'Chapter I\nThe troupe arrived.'), 'en'), '');
  assert.equal(textHeading({ ...block(1, 'Text'), title: { zh: '渡口', en: '' }, text: { zh: '渡口开了一家古着店。', en: '' } }, 'en'), '');
  assert.equal(textHeading({ ...block(1, 'Text'), title: { zh: '日记', en: 'Diary' }, text: { zh: '村口有一家店。', en: 'A shop in the village.' } }, 'zh'), '日记');
});

test('adjacent archives follow source order without wrapping at boundaries', () => {
  const channels = [{ slug: 'first' }, { slug: 'middle' }, { slug: 'last' }];
  assert.deepEqual(adjacentChannels(channels, 'first'), { previous: undefined, next: channels[1] });
  assert.deepEqual(adjacentChannels(channels, 'middle'), { previous: channels[0], next: channels[2] });
  assert.deepEqual(adjacentChannels(channels, 'last'), { previous: channels[1], next: undefined });
  assert.deepEqual(adjacentChannels(channels, 'unknown'), { previous: undefined, next: undefined });
  assert.deepEqual(adjacentChannels([channels[0]], 'first'), { previous: undefined, next: undefined });
  assert.deepEqual(adjacentChannels([], 'first'), { previous: undefined, next: undefined });
});
