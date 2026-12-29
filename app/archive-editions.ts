import arenaSnapshot from './arena-data.json' with { type: 'json' };
import {
  biographiesZh, bochumZh, budgetZh, letterClosingZh, letterOpeningZh, mothersZh, puppetTroupeZh, radioZh,
} from '../data/reading-translations.ts';
import { yunlinLetterEn } from '../data/yunlin-letter.ts';

export type Localized = { en: string; zh: string };
type ArchiveImage = { src: string; width?: number; height?: number; alt?: string };
export type ArchiveBlock = {
  id: number;
  type: string;
  title: Localized;
  description: Localized;
  text?: Localized;
  image?: ArchiveImage;
  source?: { url: string; provider: string };
  attachment?: { url: string; contentType: string; filename: string };
  channelSlug?: string;
  count?: number;
  parallelTo?: number;
};
export type ArchiveChannel = {
  id: number;
  slug: string;
  title: Localized;
  description: Localized;
  count: number;
  cover?: ArchiveImage | null;
  blocks: ArchiveBlock[];
};

const snapshot = arenaSnapshot as unknown as {
  syncedAt: string;
  channels: ArchiveChannel[];
  nestedChannels: Record<string, ArchiveChannel>;
};

// The importer puts the complete Are.na source in zh, even when it contains
// several editions. Use reviewed boundaries, not a script filter: a Chinese
// essay can quote English words, and both editions can share links.
function splitAt(source: string, marker: string) {
  const index = source.indexOf(marker);
  if (index < 0) return null;
  return [source.slice(0, index).trim(), source.slice(index).trim()] as const;
}

function parallel(source: Localized, marker: string): Localized {
  const parts = splitAt(source.zh, marker);
  if (!parts) return source;
  const [zh, en] = parts;
  return { zh, en: en.replace(/\bTeochew\b/g, 'Chaoshan') };
}

function recess(source: Localized): Localized {
  const parts = splitAt(source.zh, 'For zhuyan,');
  if (!parts) return source;
  const [intro, english] = parts;
  const clips = splitAt(english, 'Two Clips documented by CHERUBY:');
  if (!clips) return source;
  const videos = clips[1]
    .replace('Two Clips documented by CHERUBY:', 'CHERUBY 记录的两段影像：')
    .replace('Play I, Shanzhai MFA:', '第一章《山寨 MFA》：')
    .replace(/Play II,\s+East Village:/, '第二章《东村》：');
  return {
    zh: `${intro.replace(' (The Long break)', '').trim()}\n\n${videos}`,
    en: english.replace('大課間 (The Long break)', 'the long break'),
  };
}

function correspondence(source: Localized): Localized {
  // These are different letters to two cities, not translations of each other.
  const letters = splitAt(source.zh, 'Bochum, Germany');
  if (!letters) return source;
  const [yunlin, bochum] = letters;
  const urls = yunlin.match(/^https?:\/\/\S+/gm) ?? [];
  const references = splitAt(bochum, 'Links:');
  if (!references || urls.length !== yunlinLetterEn.match(/\{link\}/g)?.length) return source;
  let index = 0;
  const linksZh = references[1]
    .replace('Links:', '相关链接：')
    .replace('Dongcun Xinfu Experimental Theatre – Project Archive (Are.na)', '东村新妇实验剧团项目档案（Are.na）')
    .replace('Dongcun Xinfu Experimental Theatre – Instagram', '东村新妇实验剧团 Instagram')
    .replace('Shenzhen Documentation (Video)', '深圳站交流记录（视频）')
    .replace('Wenzhou Documentation (Video)', '温州站交流记录（视频）')
    .replace('Interview – Asian Curatorial Practice × Shanzhai MFA ×Li Jiena', '采访：亚洲策展实践 × 山寨 MFA × 李洁娜')
    .replace('Article – “Eleven Types of Beds”: SiMiao Xiuqin’s Work “Dongcun Xinfu”', '报道：“十一种床”｜寺苗秀琴作品《东村新妇》');
  const address = bochum.split('\n')[0].replace('Bochum, Germany', '德国波鸿');
  const yunlinZh = yunlin.replace(/^中文版\s*/, '')
    .replace(/AVIAMA 2026 Grants(?: – | )?Puppets and Mobility/gi, 'AVIAMA 2026 年偶戲與流動資助')
    .replace(/AVIAMA 2026 Grants/gi, 'AVIAMA 2026 年資助')
    .replace(/Puppets and Mobility/g, '偶戲與流動')
    .replace(/（(?:Letter of Support|Study Trip|Production|Research|per diem)）/g, '')
    .replace(/work-in-progress/g, '阶段性成果')
    .replace(/craft & talk/g, '边做手工边聊天');
  return {
    zh: [yunlinZh, address, bochumZh, linksZh].join('\n\n'),
    en: `${yunlinLetterEn.replace(/\{link\}/g, () => urls[index++])}\n\n${bochum}`,
  };
}

function timeline(source: Localized): Localized {
  const parts = splitAt(source.zh, '本計畫整體分為五個階段');
  if (!parts) return source;
  const [en, rest] = parts;
  const zh = splitAt(rest, 'The project is structured into five phases')?.[0] ?? rest;
  return { zh: zh.replace('work-in-progress', '阶段性成果'), en };
}

function presentation(source: Localized): Localized {
  const body = splitAt(source.zh, '一、东村新妇介绍');
  const parts = body && splitAt(body[1], 'Dongcun Xinfu Experimental Theatre x Yunlin Exchange');
  if (!parts) return source;
  const [zh, en] = parts;
  const heading = '东村新妇实验剧团 × 云林交流\n潮汕木偶戏文化交流与研究计划\nAVIAMA 2026 年“偶戏与流动”资助申请';
  return {
    zh: `${heading}\n\n${zh.replace('（Iron Rod Puppet）', '').replace('Yunlin Exchange', '雲林交流').replace('“work-in-progress”', '阶段性')}`,
    en,
  };
}

function cv(source: Localized): Localized {
  const sections = splitAt(source.zh, '### 東村新婦相关项目');
  const projects = sections && splitAt(sections[1], 'Projects related to Dongcun Xinfu Experimental Theatre');
  if (!sections || !projects) return source;
  const biographies = sections[0].replace(/^CV\s*/, '')
    .replace(/^\p{Script=Han}+[ \t]*([a-zA-Z][a-zA-Z ]*)$/gmu, '\n### $1\n').trim();
  const zh = projects[0].replace('projects related to Dongcun New Wives', '')
    .replace(/^(?:website（Are\.na）|Shenzhen Station|Wenzhou Station)：\n/gm, '')
    .replace('craft & talk', '边做手工边聊天')
    .replace('*深圳站**', '**深圳站**');
  const en = projects[1].replace('二、Records of performance', 'II. Records of performance').replace('三、', 'III.');
  return { zh: `${biographiesZh}\n\n${zh}`, en: `${biographies}\n\n### ${en}` };
}

function motivation(source: Localized): Localized {
  const letters = splitAt(source.zh, '\nMotivation Letter');
  const body = letters && splitAt(letters[1], '“东村新妇”将');
  const closing = body && splitAt(body[1], 'Thank you!');
  if (!letters || !closing) return source;
  const zh = closing[0].replace('(a village in Jieyang, Guangdong)', '（广东揭阳的一个村庄）')
    .replace('(我在这里加了一个footnote)', '（我在这里加了一个脚注）¹')
    .replace('work-in-progress', '阶段性成果').replace(' Shanzhai Drifting Theatre Toolkit', '')
    .replace(/^([123])\./gm, '$1. ');
  return {
    zh: [letterOpeningZh, zh, letterClosingZh].join('\n\n'),
    en: letters[0].replace(/^Motivation Letter\s*/, '').replace(/\n{3,}/g, '\n\n'),
  };
}

const originals: ArchiveBlock[] = snapshot.channels.flatMap(({ blocks }) => blocks);
const ethicsZh = originals.find(({ id }) => id === 42463843)?.text?.zh;
const ethicsEn = originals.find(({ id }) => id === 49336333)?.text?.en;
const letter = originals.find(({ id }) => id === 42847739)?.text;
const letterEditions = letter && motivation(letter);

function readingBlock(block: ArchiveBlock): ArchiveBlock {
  const { id, title, description, text } = block;
  if (text) {
    switch (id) {
      case 52858538:
        return { ...block, text: recess(text) };
      case 39519807:
        return {
          ...block,
          title: { ...title, en: 'In the room where I was born, the blue floor tiles' },
          description: parallel(description, 'In the room where I was born'),
          text: parallel(text, 'Last night I dreamed'),
        };
      case 39519793: {
        const versions = parallel(text, 'My earliest memory dates back');
        // Two missing spaces in the imported English were mistaken for web links.
        const en = versions.en.replace('[ground.By](http://ground.by/)', 'ground. By')
          .replace('[Grandma.It](http://grandma.it/)', 'Grandma. It')
          .replace(/([,:.])(?=[A-Za-z])/g, '$1 ');
        return {
          ...block, title: { ...title, en: 'Let a small stage be born, take me' },
          description: { ...description, zh: title.zh },
          text: { zh: versions.zh, en },
        };
      }
      case 41781591: {
        const versions = parallel(text, '#What Is a Shanzhai Troupe?');
        return {
          ...block, title: { zh: '什么是山寨剧团？', en: 'What Is a Shanzhai Troupe?' },
          description: { ...description, zh: '我们不一定要知道自己想做什么。其实，知道自己不想做什么就已经很好了。' },
          text: { zh: versions.zh.replace(/^#/, '# '), en: versions.en.replace(/^#/, '# ') },
        };
      }
      case 41539307:
        return { ...block, text: parallel(text, '"dongcunxinfu" could') };
      case 41539331: {
        const versions = parallel(text, '"dongcunxinfu" could');
        const troupe = splitAt(versions.en, '＂Xin Zheng Shun');
        if (!troupe) return { ...block, text: versions };
        const en = troupe[1].replace('＂has', '＂ has').replace('a custom pera troupe .', 'an opera troupe.');
        const note = '(Most Chaoshan opera performances are part of folk events. The village council collects contributions from villagers before inviting the troupe.)';
        return { ...block, text: { zh: versions.zh, en: `${en}\n\n${note}` } };
      }
      case 42463843:
        return { ...block, text: { ...text, en: ethicsEn ?? text.en } };
      case 49336333:
        return { ...block, parallelTo: 42463843, text: { ...text, zh: ethicsZh ?? text.zh } };
      case 42847967:
        return { ...block, text: { ...text, zh: text.zh.replace(/^Notes/, '笔记').replace('production', '制作')
          .replace('research', '研究').replace('Open Call', '公开招募').replace('30min', '30分钟') } };
      case 42847907:
        return { ...block, title: { ...title, zh: '致市政府' }, text: correspondence(text) };
      case 42847862:
        return { ...block, title: { ...title, zh: '项目时间表' }, text: timeline(text) };
      case 42847839:
        return { ...block, text: presentation(text) };
      case 42847778:
        return { ...block, title: { ...title, zh: '简历' }, text: cv(text) };
      case 42847739:
        return { ...block, title: { ...title, zh: '申请动机信' }, text: letterEditions ?? text };
      case 42841747:
        return {
          ...block, parallelTo: 42847739, title: { ...title, zh: '东村新妇实验剧团 × 云林交流申请动机信' },
          text: { ...text, zh: letterEditions?.zh ?? text.zh },
        };
      case 42841711:
        return { ...block, title: { ...title, zh: '预算' }, text: { zh: budgetZh, en: text.en.replace('**Total Income', 'Total Income') } };
      case 49926110:
        return { ...block, title: { zh: '小雨', en: 'By Xiaoyu' }, text: { ...text, zh: text.zh.replace('Intro：', '引子：') } };
      case 49336245:
        return { ...block, title: { zh: '山寨简介', en: 'An Introduction to Shanzhai' } };
    }
  }
  return readingMedia(block);
}

// Are.na uses one description field for captions, credits and entire pieces
// of writing. Classify the piece once, not by the length of its translation.
const photoWritingIds = new Set([
  49548416, 49555880, 49546553, 47811378, 42841569, 42841456, 37916040,
  41792206, 41792205, 39521784, 39521788, 38275313, 38275305,
  39559787, 39560291, 39559943, 39559923,
]);

export function photoWriting(block: ArchiveBlock) {
  return block.type === 'Image' && photoWritingIds.has(block.id) ? block.description : undefined;
}

function readingMedia(block: ArchiveBlock): ArchiveBlock {
  const { id, title, description } = block;
  const uploaded = description.zh.match(/^Uploaded by (.+) on (\d{4}-\d\d-\d\d)\.$/);
  if (uploaded) return { ...block, description: { ...description, zh: `${uploaded[1]} 上传于 ${uploaded[2]}` } };
  switch (id) {
    case 37916040:
      return { ...block, description: parallel(description, 'Li Jiena,') };
    case 41792206:
      return { ...block, description: parallel(description, 'This is an invitation') };
    case 39521788:
      return { ...block, title: { ...title, zh: '死亡之舞' }, description: parallel(description, 'The past two days') };
    case 38275313:
    case 38275305:
      return { ...block, title: parallel(title, 'two ships'), description: parallel(description, id === 38275313 ? 'At countless crossroads' : 'Having seen off') };
    case 39564296:
      return { ...block, title: { ...title, zh: '第一部分：引子，行板，机械地' } };
    case 38275279:
      return { ...block, title: { ...title, zh: '单簧管滑音' } };
    case 39532906:
    case 42841456:
      return { ...block, description: { ...description, zh: puppetTroupeZh } };
    case 39561037:
      return { ...block, title: { ...title, zh: '奥特之母' }, description: { zh: mothersZh, en: description.en.replace('- Deutsch siehe unten - ', '') } };
    case 39541202:
      return { ...block, title: { ...title, zh: '个人编年史 · Radio Alhara 25-03-25 · manymanybow ིྀ' }, description: { ...description, zh: radioZh } };
    case 39623034:
      return { ...block, description: { ...description, zh: '在 YouTube 欣赏喜爱的视频和音乐，上传原创内容，与亲友和全世界分享。' } };
    case 47028115:
      return { ...block, description: { ...description, zh: '基于公司内部资料的 AI 协作空间。可在团队的项目、会议和关联应用中创建和协调智能体。' } };
    case 42848169:
      return { ...block, title: { ...title, zh: '项目介绍.pdf' } };
    case 42848157:
      return { ...block, title: { ...title, zh: '东村新妇与云林交流项目介绍.pdf' } };
    default:
      return block;
  }
}

function readingChannel(channel: ArchiveChannel): ArchiveChannel {
  return {
    ...channel,
    title: channel.slug === 'dongcun-xinfu-experimental-theatre'
      ? { ...channel.title, zh: '东村新妇实验剧团' } : channel.title,
    description: channel.slug === 'essrtdg7kr8'
      ? parallel(channel.description, '"dongcunxinfu" could') : channel.description,
    blocks: channel.blocks.map(readingBlock),
  };
}

export const mainChannels = snapshot.channels.map(readingChannel);
export const allChannels = new Map([...mainChannels, ...Object.values(snapshot.nestedChannels).map(readingChannel)]
  .map((channel) => [channel.slug, channel]));
export const syncedAt = snapshot.syncedAt;
