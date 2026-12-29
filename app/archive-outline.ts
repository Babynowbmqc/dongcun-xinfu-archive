import { plainPostLabel } from './post-format.ts';
import type { ArchiveBlock, Localized } from './archive-editions.ts';

type OutlineBlock = Pick<ArchiveBlock, 'id' | 'type' | 'title' | 'text' | 'image' | 'parallelTo'>;

export function text(value: Localized | undefined, language: keyof Localized) {
  return value?.[language] || value?.zh || value?.en || '';
}

export function groupArchiveBlocks<T extends OutlineBlock>(blocks: T[], slug: string) {
  const groups: { id: string; aliasId?: string; photos: boolean; blocks: T[] }[] = [];
  for (const [index, block] of blocks.entries()) {
    const id = `section-${slug}-${index}-${block.id}`;
    const photos = block.type === 'Image' && Boolean(block.image);
    const previous = groups.at(-1);
    // A separately archived translation still has published section links.
    if (previous && block.parallelTo === previous.blocks[0].id) {
      previous.aliasId = id;
      previous.blocks.push(block);
    } else if (photos && previous?.photos) previous.blocks.push(block);
    else groups.push({ id, photos, blocks: [block] });
  }
  return groups;
}

export function outlineLabel(block: OutlineBlock, language: keyof Localized) {
  const value = plainPostLabel(text(block.title, language).trim() || text(block.text, language).split('\n').find((line) => line.trim())?.trim() || '');
  const characters = Array.from(value);
  return characters.length > 64 ? `${characters.slice(0, 64).join('')}…` : value;
}

export function textHeading(block: OutlineBlock, language: keyof Localized) {
  const title = text(block.title, language).trim();
  const body = text(block.text, language);
  const normalize = (value: string) => plainPostLabel(value).replace(/\s+/g, '').replace(/(?:…+|\.{3,})$/, '');
  const normalizedTitle = normalize(title);
  return !normalizedTitle || normalize(body).startsWith(normalizedTitle) ? '' : plainPostLabel(title).trim();
}

export function adjacentChannels<T extends { slug: string }>(channels: T[], slug: string) {
  const index = channels.findIndex((channel) => channel.slug === slug);
  return {
    previous: index > 0 ? channels[index - 1] : undefined,
    next: index >= 0 && index + 1 < channels.length ? channels[index + 1] : undefined,
  };
}
