'use client';

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react';
import { allChannels, mainChannels, photoWriting, syncedAt, type ArchiveBlock, type ArchiveChannel } from './archive-editions';
import { adjacentChannels, groupArchiveBlocks, outlineLabel, text, textHeading } from './archive-outline';
import { PostText } from './post-text';
import { Arrow, LanguageSwitch, SiteFooter, SiteHeader, siteCopy, troupeName as name, useLanguage, type Language } from './site';

const subscribeHydration = () => () => undefined;
function subscribeLocation(notify: () => void) {
  window.addEventListener('hashchange', notify);
  window.addEventListener('popstate', notify);
  return () => {
    window.removeEventListener('hashchange', notify);
    window.removeEventListener('popstate', notify);
  };
}

function channelPath(hash: string): string[] {
  const path = hash.slice(1).split('?')[0].split('/');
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

function navigateSibling(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  // Siblings share one reader history entry so Return still reaches their parent.
  window.history.replaceState(window.history.state, '', event.currentTarget.hash);
  window.dispatchEvent(new Event('hashchange'));
}

const copy = {
  en: {
    ...siteCopy.en,
    intro: 'An itinerant Shanzhai Chaoshan opera troupe rooted in Dongcun.',
    heroAlt: 'Puppets resting on a small Chaoshan opera stage',
    rehearsalAlt: 'Musicians rehearsing under a striped cloth canopy',
    close: 'Back to archive',
    back: 'Back',
    empty: 'No materials yet.',
    openSource: 'Source',
    openFile: 'Open file',
    workingTranslation: 'Chinese originals / English working translations',
    contents: 'Contents',
    adjacentTop: 'Adjacent archives, header',
    adjacentBottom: 'Adjacent archives, end of archive',
    previousArchive: 'Previous',
    nextArchive: 'Next',
  },
  zh: {
    ...siteCopy.zh,
    intro: '一个扎根潮汕东村、持续漂流的山寨潮剧团。',
    heroAlt: '摆放在潮剧小戏台上的木偶',
    rehearsalAlt: '条纹布篷下的乐手们在排练',
    close: '返回档案',
    back: '返回',
    empty: '暂无内容。',
    openSource: '来源',
    openFile: '打开文件',
    workingTranslation: '中文原文 / 英文工作译文',
    contents: '目录',
    adjacentTop: '相邻档案，顶部',
    adjacentBottom: '相邻档案，正文末尾',
    previousArchive: '上一个',
    nextArchive: '下一个',
  },
};

function syncedLabel(language: Language) {
  const date = new Date(`${syncedAt}T00:00:00+08:00`);
  const formatted = new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-GB', {
    day: 'numeric',
    month: language === 'zh' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'Asia/Shanghai',
  }).format(date);
  return language === 'zh' ? `档案快照 · ${formatted}` : `Archive snapshot · ${formatted}`;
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

function StageIntro({ active }: { active: boolean }) {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const duration = active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1600 : 0;
    const timer = window.setTimeout(() => {
      setDismissed(true);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [active]);
  if (dismissed) return null;
  return (
    <div className="stage-intro" data-active={active} aria-hidden="true"
      onAnimationEnd={(event) => { if (event.target === event.currentTarget) setDismissed(true); }}>
      {(['left', 'right'] as const).map((side) => (
        <div className={`stage-panel stage-panel-${side}`} key={side}>
          {Array.from({ length: 12 }, (_, index) => (
            <span className="stage-fold" key={index} style={{ '--fold': index, '--texture-x': side === 'left' ? index : 23 - index } as CSSProperties} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ChannelPagination({ language, previous, next, parentPath, compact = false }: {
  language: Language;
  previous?: ArchiveChannel;
  next?: ArchiveChannel;
  parentPath: string[];
  compact?: boolean;
}) {
  if (compact && !previous && !next) return null;
  return (
    <nav className={compact ? 'channel-pagination compact' : 'channel-pagination'} aria-label={compact ? copy[language].adjacentTop : copy[language].adjacentBottom}>
      {[{ channel: previous, label: copy[language].previousArchive, direction: 'left' as const },
        { channel: next, label: copy[language].nextArchive, direction: 'right' as const }].map(({ channel, label, direction }) => {
        const content = <><Arrow direction={direction} /><span><span className="page-label">{label}</span>{channel && <strong>{text(channel.title, language)}</strong>}</span></>;
        return channel
          ? <a key={direction} className={`page-${direction}`} href={`#${[...parentPath, channel.slug].join('/')}`} onClick={navigateSibling}
            aria-label={`${label}: ${text(channel.title, language)}`} title={text(channel.title, language)}>{content}</a>
          : <span key={direction} className={`page-${direction} page-unavailable`} aria-disabled="true">{content}</span>;
      })}
    </nav>
  );
}

function TextBlock({ block, language }: { block: ArchiveBlock; language: Language }) {
  return (
    <article className="archive-block text-block" data-block-id={block.id}>
      <PostText value={text(block.text, language)} language={language} className="text-content" />
    </article>
  );
}

function MediaText({ block, language }: { block: ArchiveBlock; language: Language }) {
  if (block.type === 'Image') {
    const prose = text(photoWriting(block), language);
    return prose ? <PostText value={prose} language={language} className="text-content" /> : null;
  }
  const title = text(block.title, language);
  const description = text(block.description, language);
  if (!title && !description) return null;
  return (
    <div className="media-caption">
      {title && <h3>{title}</h3>}
      {description && <PostText value={description} language={language} className="media-description" />}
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
      <MediaText block={block} language={language} />
      <div className="block-actions">
        {block.source?.url && <a href={block.source.url} target="_blank" rel="noreferrer">{copy[language].openSource}<Arrow direction="out" /></a>}
        {block.attachment && !isAudio && <a href={block.attachment.url} target="_blank" rel="noreferrer">{copy[language].openFile}<Arrow direction="out" /></a>}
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
  const contents = useRef<HTMLDivElement>(null);
  const [contentsOpen, setContentsOpen] = useState(false);
  const groups = useMemo(() => groupArchiveBlocks(channel.blocks, channel.slug), [channel]);
  const sections = useMemo(() => groups.map((group) => ({
    ...group,
    label: group.photos ? '' : outlineLabel(group.blocks[0], language),
    heading: group.blocks[0].type === 'Text' ? textHeading(group.blocks[0], language) : '',
  })), [groups, language]);
  const outline = useMemo(() => sections.filter(({ photos, label }) => !photos && label), [sections]);
  const ordinals = useMemo(() => new Map(outline.map((section, index) => [section.id, index + 1])), [outline]);
  const [activeSection, setActiveSection] = useState('');
  const activeId = outline.some(({ id }) => id === activeSection) ? activeSection : outline[0]?.id;
  const parentPath = path.slice(0, -1);
  const siblings = path.length === 1 ? mainChannels : [...new Set(allChannels.get(parentPath.at(-1)!)?.blocks
    .filter((block) => block.type === 'Channel').map((block) => block.channelSlug))]
    .map((slug) => allChannels.get(slug ?? '')).filter((item): item is ArchiveChannel => Boolean(item));
  const neighbors = adjacentChannels(siblings, channel.slug);

  useEffect(() => {
    const element = dialog.current;
    const chrome = element?.querySelector('.channel-chrome');
    if (!element || !chrome) return;
    const observer = new ResizeObserver(() => element.style.setProperty('--reader-bar-height', `${chrome.getBoundingClientRect().height}px`));
    observer.observe(chrome);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element || outline.length < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const chromeBottom = element.querySelector('.channel-chrome')?.getBoundingClientRect().bottom ?? 56;
      const toggleBottom = contents.current?.querySelector('.contents-toggle')?.getBoundingClientRect().bottom ?? 0;
      const boundary = Math.max(chromeBottom, toggleBottom) + 36;
      let current = outline[0].id;
      for (const group of outline) {
        const section = document.getElementById(group.id);
        if (section && section.getBoundingClientRect().top <= boundary) current = group.id;
      }
      if (element.scrollTop > 0 && element.scrollTop + element.clientHeight >= element.scrollHeight - 2) current = outline.at(-1)!.id;
      setActiveSection(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    element.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    const page = element.querySelector('.channel-page');
    if (page) observer.observe(page);
    schedule();
    return () => {
      element.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [outline]);

  useEffect(() => {
    const list = contents.current?.querySelector('nav');
    const link = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !link) return;
    // Translated labels can reflow without changing the active section or viewport.
    const observer = new ResizeObserver(() => {
      const frame = list.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      if (item.top < frame.top) list.scrollTop += Math.floor(item.top - frame.top);
      else if (item.bottom > frame.bottom) list.scrollTop += Math.ceil(item.bottom - frame.bottom);
    });
    observer.observe(list);
    observer.observe(list.querySelector('ol')!);
    return () => observer.disconnect();
  }, [activeId, language]);

  const jumpToSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setContentsOpen(false);
    window.requestAnimationFrame(() => {
      const section = document.getElementById(id);
      section?.scrollIntoView({ block: 'start', behavior: 'instant' });
      section?.focus({ preventScroll: true });
      setActiveSection(id);
    });
  };

  const keepReadingPosition = () => {
    const reader = dialog.current;
    const section = activeId && document.getElementById(activeId);
    if (!reader || !section || !section.querySelector('.text-block')) return;
    const before = section.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(section).scrollMarginTop);
    if (before.top > inset + 1 || before.bottom <= inset) return;
    // Translations have different paragraph breaks, so anchor to the article,
    // not a paragraph index or the whole dialog's scroll offset.
    const progress = Math.max(0, (inset - before.top) / before.height);
    window.requestAnimationFrame(() => {
      if (!section.isConnected) return;
      const after = section.getBoundingClientRect();
      reader.scrollTop += after.top + progress * after.height - parseFloat(getComputedStyle(section).scrollMarginTop);
    });
  };

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element || previous.current?.hash === hash) return;
    setContentsOpen(false);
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
    const sectionId = new URLSearchParams(hash.split('?')[1] ?? '').get('section');
    const target = sectionId && groups.find(({ id, aliasId }) => id === sectionId || aliasId === sectionId);
    if (target) {
      const frame = window.requestAnimationFrame(() => {
        const section = document.getElementById(target.id);
        section?.scrollIntoView({ block: 'start', behavior: 'instant' });
        section?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    heading.current?.focus({ preventScroll: true });
  }, [hash, path, groups]);

  const mainIndex = mainChannels.findIndex((item) => item.slug === channel.slug);
  return (
    <dialog ref={dialog} className="channel-overlay" aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="channel-chrome">
        <div className="channel-bar shell">
          <button type="button" className="channel-return" onClick={path.length > 1 ? onBack : onClose}
            aria-label={path.length > 1 ? copy[language].back : copy[language].close}>
            <Arrow direction="left" />
            {path.length > 1 ? copy[language].back : (
              <>
                <span className="return-full">{copy[language].close}</span>
                <span className="return-short">{copy[language].back}</span>
              </>
            )}
          </button>
          <ChannelPagination compact language={language} {...neighbors} parentPath={parentPath} />
          <div className="channel-tools">
            <LanguageSwitch language={language} beforeChange={keepReadingPosition} />
            {path.length > 1 && <button type="button" onClick={onClose}>{copy[language].close}</button>}
          </div>
        </div>
      </div>
      <div className={`channel-page shell${outline.length > 1 ? ' has-contents' : ''}`}>
        {outline.length > 1 && (
          <aside className="channel-sidebar">
            <div className="channel-contents" ref={contents} data-open={contentsOpen}>
              <button className="contents-toggle" type="button" aria-expanded={contentsOpen} aria-controls={`${titleId}-contents`}
                onClick={() => setContentsOpen((open) => !open)}>
                {copy[language].contents}<span className="contents-current">{outline.find(({ id }) => id === activeId)?.label}</span>
                <Arrow direction={contentsOpen ? 'left' : 'right'} />
              </button>
              <div className="contents-body" id={`${titleId}-contents`}>
                <p className="contents-heading">{copy[language].contents}</p>
                <nav aria-label={copy[language].contents}>
                  <ol role="list">
                    {outline.map((section, index) => (
                      <li key={section.id}>
                        <a href={`#${path.join('/')}?section=${section.id}`} aria-current={activeId === section.id ? 'location' : undefined}
                          onClick={(event) => jumpToSection(event, section.id)}>
                          <span className="contents-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                          <span>{section.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            </div>
          </aside>
        )}
        <section className="channel-content" aria-labelledby={titleId}>
        <div className="channel-heading">
          {mainIndex >= 0 && <span className="channel-ordinal" aria-hidden="true">{String(mainIndex + 1).padStart(2, '0')}</span>}
          <h2 ref={heading} id={titleId} tabIndex={-1}>{text(channel.title, language)}</h2>
          {text(channel.description, language) && <p className="channel-description">{text(channel.description, language)}</p>}
        </div>
        {channel.blocks.length ? (
          <div className="archive-sections">
            {sections.map((section) => {
              const Group = section.photos || !section.label ? 'div' : 'section';
              return (
                <Group className={`archive-group${section.photos ? ' photo-group' : ''}`} id={section.id} key={section.id}
                  aria-label={Group === 'section' ? `${ordinals.get(section.id)} ${section.label}` : undefined} tabIndex={-1}>
                  {section.heading && <h3 className="group-heading">{section.heading}</h3>}
                  <div className="blocks-grid">
                    {(section.photos ? section.blocks : [section.blocks[0]]).map((block, index) =>
                      <BlockCard key={`${channel.slug}-${block.id}-${index}`} block={block} language={language} path={path} />)}
                  </div>
                </Group>
              );
            })}
          </div>
        ) : <p className="empty-channel">{copy[language].empty}</p>}
        <ChannelPagination language={language} {...neighbors} parentPath={parentPath} />
        </section>
      </div>
    </dialog>
  );
}

export default function Home() {
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const language = useLanguage();
  const hash = useSyncExternalStore(subscribeLocation, () => window.location.hash, () => '');
  const path = useMemo(() => channelPath(hash), [hash]);
  const selectedChannel = allChannels.get(path.at(-1) ?? '');
  const previousRoot = useRef('');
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

  useEffect(() => {
    // Legacy About links used the /#about fragment before it became a page.
    if (hash === '#about') window.location.replace('/about');
  }, [hash]);

  useEffect(() => {
    // Native fragment scrolling clears focus after popstate, before hashchange.
    if (hash !== '#archive' || previousRoot.current) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('archive-title')?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, path]);

  const closeChannel = () => {
    returnFromChannel('#archive', window.history.state?.archiveDepth || 1);
  };

  return (
    <>
      {hydrated && <StageIntro active={!selectedChannel && (!hash || hash === '#top')} />}
      <SiteHeader language={language} page="archive" />

      <main className="shell" id="main" tabIndex={-1}>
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
          </figure>
        </section>

        <section className="archive-section" id="archive" aria-labelledby="archive-title">
          <div className="archive-frontispiece">
            <h2 id="archive-title" tabIndex={-1}>{copy[language].archive}</h2>
            <img src="/arena/rehearsal.jpg" alt={copy[language].rehearsalAlt} width={900} height={1200} loading="lazy" />
          </div>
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
      </main>

      <SiteFooter language={language} />

      {selectedChannel && <ChannelView channel={selectedChannel} language={language} path={path} hash={hash} onClose={closeChannel}
        onBack={() => returnFromChannel(`#${path.slice(0, -1).join('/')}`, 1)} />}
    </>
  );
}
