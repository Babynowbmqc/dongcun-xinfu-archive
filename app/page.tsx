'use client';

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import archiveData from './arena-data.json';

type Language = 'en' | 'zh';
type Localized = { en: string; zh: string };
type ArchiveImage = { src: string; width?: number; height?: number; alt?: string };
type ArchiveBlock = {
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
};
type ArchiveChannel = {
  id: number;
  slug: string;
  title: Localized;
  description: Localized;
  count: number;
  cover?: ArchiveImage | null;
  blocks: ArchiveBlock[];
};

const mainChannels = archiveData.channels as ArchiveChannel[];
const nestedChannels = archiveData.nestedChannels as Record<string, ArchiveChannel>;
const allChannels = new Map([...mainChannels, ...Object.values(nestedChannels)].map((channel) => [channel.slug, channel]));
const name = {
  en: 'Dongcun Xinfu Shanzhai Chaoshan Opera Troupe',
  zh: '东村新妇山寨剧团',
};

const languageKey = 'dongcun-language';
let currentLanguage: Language = 'en';

function subscribeLanguage(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === languageKey || event.key === null) notify();
  };
  window.addEventListener(languageKey, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(languageKey, notify);
    window.removeEventListener('storage', onStorage);
  };
}

function readLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(languageKey);
    if (stored === 'zh' || stored === 'en') return stored;
  } catch {
    // Language switching still works when storage is unavailable.
  }
  return currentLanguage;
}

function toggleLanguage() {
  currentLanguage = readLanguage() === 'en' ? 'zh' : 'en';
  try {
    window.localStorage.setItem(languageKey, currentLanguage);
  } catch {
    // Keep the selection in memory.
  }
  window.dispatchEvent(new Event(languageKey));
}

function subscribeLocation(notify: () => void) {
  window.addEventListener('hashchange', notify);
  window.addEventListener('popstate', notify);
  return () => {
    window.removeEventListener('hashchange', notify);
    window.removeEventListener('popstate', notify);
  };
}

function channelPath(hash: string): string[] {
  const path = hash.slice(1).split('/');
  if (!allChannels.has(path[0])) return [];

  if (path.length === 1 && !mainChannels.some(({ slug }) => slug === path[0])) {
    const parent = mainChannels.find((channel) => channel.blocks.some(({ channelSlug }) => channelSlug === path[0]));
    return parent ? [parent.slug, path[0]] : path;
  }
  return path.every((slug, index) => index === 0 || (
    allChannels.has(slug) && allChannels.get(path[index - 1])?.blocks.some(({ channelSlug }) => channelSlug === slug)
  )) ? path : [];
}

function navigateChannel(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const href = event.currentTarget.hash;
  const currentHash = window.location.hash;
  if (href === currentHash) return;

  const { history } = window;
  let depth = 0;
  if (channelPath(currentHash).length) {
    depth = history.state?.archiveDepth ?? 0;
    if (!depth) {
      // A shared link has no catalogue entry behind it. Add one before nesting.
      history.replaceState(history.state, '', '#archive');
      history.pushState({ archiveDepth: 1 }, '', currentHash);
      depth = 1;
    }
  } else if (currentHash && currentHash !== '#archive') {
    // Keep section anchors in history, but return from the reader to the catalogue.
    history.pushState(null, '', '#archive');
  }
  history.pushState({ archiveDepth: depth + 1 }, '', href);
  window.dispatchEvent(new Event('hashchange'));
}

function returnFromChannel(hash: string, steps: number) {
  const depth = window.history.state?.archiveDepth;
  if (typeof depth === 'number' && depth >= steps) {
    window.history.go(-steps);
  } else {
    window.history.replaceState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  }
}

const copy = {
  en: {
    archive: 'Live archive',
    intro: 'An itinerant Shanzhai Chaoshan opera troupe rooted in Dongcun.',
    skip: 'Skip to main content',
    navigation: 'Main navigation',
    external: 'External links',
    heroAlt: 'Puppets resting on a small Chaoshan opera stage',
    aboutAlt: 'A temporary Dongcun Xinfu stage made from a bed',
    about: 'About the troupe',
    aboutBody: 'Dongcun Xinfu works through imperfect copying. We learn from living Chaoshan opera and iron-rod puppetry, build low-tech stages, recruit locally, and let every stop rewrite the troupe.',
    arenaDoor: 'Complete archive on Are.na',
    instagramDoor: 'Dongcun Xinfu on Instagram',
    blocks: 'blocks',
    close: 'Back to archive',
    back: 'Back',
    empty: 'This channel is open and waiting for its first block.',
    readMore: 'Read complete text',
    readLess: 'Collapse text',
    openSource: 'Open external source',
    openFile: 'Open file',
    nested: 'Open nested channel',
    fieldNote: 'FIELD NOTE 001 · PUPPET STAGE, CHAOSHAN',
    workingTranslation: 'Chinese originals / English working translations',
  },
  zh: {
    archive: '活的档案',
    intro: '一个扎根潮汕东村、持续漂流的山寨潮剧团。',
    skip: '跳至主要内容',
    navigation: '主导航',
    external: '外部链接',
    heroAlt: '摆放在潮剧小戏台上的木偶',
    aboutAlt: '东村新妇用床搭建的临时戏台',
    about: '关于剧团',
    aboutBody: '东村新妇以“不完整的临摹”工作。我们向活着的潮剧与铁枝木偶戏学习，搭建低技术舞台，沿途公开招募，让每一站重新改写剧团。',
    arenaDoor: 'Are.na 整体档案',
    instagramDoor: '东村新妇 Instagram',
    blocks: '个区块',
    close: '返回档案',
    back: '返回',
    empty: '这个频道已经打开，正在等待第一个区块。',
    readMore: '阅读全文',
    readLess: '收起正文',
    openSource: '打开外部来源',
    openFile: '打开文件',
    nested: '打开嵌套频道',
    fieldNote: 'FIELD NOTE 001 · 潮汕木偶戏台',
    workingTranslation: '中文原文 / 英文工作译文',
  },
};

function syncedLabel(language: Language) {
  const date = new Date(`${archiveData.syncedAt}T00:00:00+08:00`);
  const formatted = new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-GB', {
    day: 'numeric',
    month: language === 'zh' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'Asia/Shanghai',
  }).format(date);
  return language === 'zh' ? `档案快照 · ${formatted}` : `Archive snapshot · ${formatted}`;
}

function text(value: Localized | undefined, language: Language) {
  if (!value) return '';
  return value[language] || value.zh || value.en;
}

function youtubeEmbed(url: string) {
  try {
    const parsed = new URL(url);
    let id = '';
    if (parsed.hostname.includes('youtu.be')) id = parsed.pathname.slice(1);
    if (parsed.pathname.startsWith('/shorts/')) id = parsed.pathname.split('/')[2] || '';
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) id = parsed.searchParams.get('v') || '';
    if (!id) return null;
    const start = parsed.searchParams.get('t')?.replace(/\D/g, '') || '';
    return `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ''}`;
  } catch {
    return null;
  }
}

function Arrow({ direction = 'right' }: { direction?: 'right' | 'left' | 'out' }) {
  return (
    <svg className={`arrow arrow-${direction}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

function LanguageSwitch({ language }: { language: Language }) {
  const target = language === 'en' ? 'zh' : 'en';
  return (
    <button className="language-switch" type="button" onClick={toggleLanguage} aria-label={language === 'en' ? 'Switch to Chinese' : '切换到英文'}>
      <span lang="en" className={target === 'zh' ? 'active' : ''}>EN</span>
      <span aria-hidden="true">/</span>
      <span lang="zh-CN" className={target === 'en' ? 'active' : ''}>中</span>
    </button>
  );
}

function TextBlock({ block, language }: { block: ArchiveBlock; language: Language }) {
  const value = text(block.text, language);
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();
  const isLong = value.length >= 900;
  const paragraphEnd = value.lastIndexOf('\n', 600);
  const wordEnd = language === 'en' ? value.lastIndexOf(' ', 600) : -1;
  const trimAt = paragraphEnd > 400 ? paragraphEnd : wordEnd;
  const preview = isLong && !expanded ? `${value.slice(0, trimAt > 220 ? trimAt : 600).trimEnd()}…` : value;

  return (
    <article className="archive-block text-block">
      {text(block.title, language) && <h3>{text(block.title, language)}</h3>}
      <div className="text-content" id={contentId}>
        {preview.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
      {isLong && (
        <button className="text-toggle" type="button" aria-expanded={expanded} aria-controls={contentId} onClick={() => setExpanded((current) => !current)}>
          {expanded ? copy[language].readLess : copy[language].readMore}
        </button>
      )}
    </article>
  );
}

function MediaCaption({ block, language }: { block: ArchiveBlock; language: Language }) {
  const title = text(block.title, language);
  const description = text(block.description, language);
  if (!title && !description) return null;
  return (
    <div className="media-caption">
      {title && <h3>{title}</h3>}
      {description && <p>{description}</p>}
    </div>
  );
}

function BlockCard({ block, language, path }: { block: ArchiveBlock; language: Language; path: string[] }) {
  if (block.type === 'Text' && block.text) return <TextBlock block={block} language={language} />;

  if (block.type === 'Channel' && block.channelSlug) {
    return (
      <a className="archive-block nested-block" href={`#${[...path, block.channelSlug].join('/')}`}
        data-channel={block.channelSlug} onClick={navigateChannel}>
        <h3>{text(block.title, language)}</h3>
        <span>{copy[language].nested}</span>
        <Arrow />
      </a>
    );
  }

  const embedUrl = block.source?.url ? youtubeEmbed(block.source.url) : null;
  const contentType = block.attachment?.contentType || '';
  const isVideo = contentType.startsWith('video/');
  const isAudio = contentType.startsWith('audio/');
  const isPdf = contentType === 'application/pdf';

  return (
    <article className={`archive-block media-block type-${block.type.toLowerCase()}`}>
      {embedUrl ? (
        <div className="video-frame"><iframe src={embedUrl} title={text(block.title, language) || 'Video'} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
      ) : isVideo && block.attachment ? (
        <video controls preload="metadata" poster={block.image?.src}><source src={block.attachment.url} type={contentType} /></video>
      ) : isAudio && block.attachment ? (
        <div className="audio-card">{block.image && <img src={block.image.src} alt={text(block.title, language)} loading="lazy" />}<audio controls preload="metadata"><source src={block.attachment.url} type={contentType} /></audio></div>
      ) : isPdf && block.attachment ? (
        <iframe className="pdf-frame" src={block.attachment.url} title={text(block.title, language) || 'PDF'} loading="lazy" />
      ) : block.image ? (
        <img className="block-image" src={block.image.src} alt={block.image.alt || text(block.title, language)} width={block.image.width} height={block.image.height} loading="lazy" />
      ) : null}
      <MediaCaption block={block} language={language} />
      <div className="block-actions">
        {block.source?.url && <a href={block.source.url} target="_blank" rel="noreferrer">{copy[language].openSource}<Arrow direction="out" /></a>}
        {block.attachment && !isVideo && !isAudio && <a href={block.attachment.url} target="_blank" rel="noreferrer">{copy[language].openFile}<Arrow direction="out" /></a>}
      </div>
    </article>
  );
}

function ChannelView({ channel, language, path, hash, onClose, onBack }: {
  channel: ArchiveChannel;
  language: Language;
  path: string[];
  hash: string;
  onClose: () => void;
  onBack: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef<{ hash: string; path: string[] }>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element || previous.current?.hash === hash) return;
    const last = previous.current?.path;
    previous.current = { hash, path };
    if (last && last.length === path.length + 1 && path.every((slug, index) => slug === last[index])) {
      const trigger = [...element.querySelectorAll<HTMLAnchorElement>('[data-channel]')]
        .find((link) => link.dataset.channel === last.at(-1));
      if (trigger) {
        trigger.focus({ preventScroll: true });
        trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
        return;
      }
    }
    element.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [hash, path]);

  const mainIndex = mainChannels.findIndex((item) => item.slug === channel.slug);
  return (
    <dialog ref={dialog} className="channel-overlay" aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="channel-chrome">
        <header className="channel-bar shell">
          <button type="button" className="channel-return" onClick={path.length > 1 ? onBack : onClose}>
            <Arrow direction="left" />{path.length > 1 ? copy[language].back : copy[language].close}
          </button>
          <div className="channel-tools">
            <LanguageSwitch language={language} />
            {path.length > 1 && <button type="button" onClick={onClose}>{copy[language].close}</button>}
          </div>
        </header>
      </div>
      <section className="channel-page shell" aria-labelledby={titleId}>
        <div className="channel-heading">
          {mainIndex >= 0 && <span className="channel-ordinal" aria-hidden="true">{String(mainIndex + 1).padStart(2, '0')}</span>}
          <div>
            <h2 ref={heading} id={titleId} tabIndex={-1}>{text(channel.title, language)}</h2>
            <p className="block-count">{formatBlocks(channel.count, language)}</p>
          </div>
          {text(channel.description, language) && <p className="channel-description">{text(channel.description, language)}</p>}
        </div>
        {channel.blocks.length ? (
          <div className="blocks-grid">
            {channel.blocks.map((block) => <BlockCard key={`${channel.slug}-${block.id}`} block={block} language={language} path={path} />)}
          </div>
        ) : <p className="empty-channel">{copy[language].empty}</p>}
      </section>
    </dialog>
  );
}

function formatBlocks(count: number, language: Language) {
  if (language === 'en' && count === 1) return '1 block';
  return `${count} ${copy[language].blocks}`;
}

export default function Home() {
  const language = useSyncExternalStore(subscribeLanguage, readLanguage, () => 'en' as const);
  const hash = useSyncExternalStore(subscribeLocation, () => window.location.hash, () => '');
  const path = useMemo(() => channelPath(hash), [hash]);
  const selectedChannel = allChannels.get(path.at(-1) ?? '');
  const previousRoot = useRef('');
  const otherLanguage = language === 'zh' ? 'en' : 'zh';

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);

  useEffect(() => {
    if (path[0]) {
      previousRoot.current = path[0];
    } else if (previousRoot.current) {
      // Let browser and router scroll restoration finish before returning focus.
      const frame = window.requestAnimationFrame(() => {
        const row = document.getElementById(`entry-${previousRoot.current}`);
        previousRoot.current = '';
        if (!row) return;
        row.focus({ preventScroll: true });
        const { top, bottom } = row.getBoundingClientRect();
        if (top < 0 || bottom >= window.innerHeight) {
          row.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [hash, path]);

  const closeChannel = () => {
    returnFromChannel('#archive', window.history.state?.archiveDepth || 1);
  };

  return (
    <>
      <a className="skip-link" href="#top">{copy[language].skip}</a>
      <header className="topbar shell">
        <a className="wordmark" href="#top">
          <span lang="zh-CN">{name.zh}</span><span className="wordmark-en" lang="en">{name.en}</span>
        </a>
        <nav aria-label={copy[language].navigation}>
          <a className="archive-nav" href="#archive">{copy[language].archive}</a>
          <a href="#about">{copy[language].about}</a>
        </nav>
        <LanguageSwitch language={language} />
      </header>

      <main className="shell" id="top" tabIndex={-1}>
        <section className="hero" aria-labelledby="troupe-name">
          <div className="hero-copy">
            <h1 id="troupe-name" className="troupe-name">
              <span className="name-zh" lang="zh-CN">{name.zh}</span>
              <span className="name-en" lang="en">{name.en}</span>
            </h1>
            <p className="intro">{copy[language].intro}</p>
          </div>
          <figure className="hero-image-wrap">
            <img className="hero-image" src="/arena/371.jpg" alt={copy[language].heroAlt} width={1440} height={960} fetchPriority="high" />
            <span className="curtain curtain-left" aria-hidden="true" />
            <span className="curtain curtain-right" aria-hidden="true" />
            <figcaption className="sr-only">{copy[language].fieldNote}</figcaption>
          </figure>
        </section>

        <section className="archive-section" id="archive" aria-labelledby="archive-title">
          <h2 className="ruled-title" id="archive-title">{copy[language].archive}</h2>
          <ol className="channel-list" role="list">
            {mainChannels.map((channel, index) => (
              <li key={channel.slug}>
                <a className="channel-card" href={`#${channel.slug}`} id={`entry-${channel.slug}`} onClick={navigateChannel}>
                  <span className="channel-ordinal" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="channel-title">{text(channel.title, language)}</span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ol>
          <p className="archive-meta">{syncedLabel(language)}<span>{copy[language].workingTranslation}</span></p>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <div className="about-copy">
            <h2 id="about-title">{copy[language].about}</h2>
            <p>{copy[language].aboutBody}</p>
          </div>
          <img src="/arena/bed-stage.jpg" alt={copy[language].aboutAlt} width={1200} height={800} loading="lazy" />
        </section>

        <nav className="external-gates" aria-label={copy[language].external}>
          <a href="https://www.are.na/m4a6blpm_hc" target="_blank" rel="noreferrer">{copy[language].arenaDoor}<Arrow direction="out" /></a>
          <a href="https://instagram.com/dongcunxinfu?psln=MXg0enRqNm81eWN4aw%3D%3D" target="_blank" rel="noreferrer">{copy[language].instagramDoor}<Arrow direction="out" /></a>
        </nav>
      </main>

      <footer className="site-footer shell">
        <strong>{name[language]}</strong>
        <span lang={otherLanguage === 'zh' ? 'zh-CN' : 'en'}>{name[otherLanguage]}</span>
      </footer>

      {selectedChannel && <ChannelView channel={selectedChannel} language={language} path={path} hash={hash} onClose={closeChannel}
        onBack={() => returnFromChannel(`#${path.slice(0, -1).join('/')}`, 1)} />}
    </>
  );
}
