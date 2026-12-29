'use client';

import { useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';

export type Language = 'en' | 'zh';
export const troupeName = {
  en: 'Dongcun Xinfu Shanzhai Chaoshan Opera Troupe',
  zh: '东村新妇山寨剧团',
};

export const siteCopy = {
  en: {
    archive: 'Live archive',
    skip: 'Skip to main content',
    navigation: 'Main navigation',
    external: 'External links',
    about: 'About the troupe',
    aboutBody: 'Dongcun Xinfu works through imperfect copying. We learn from living Chaoshan opera and iron-rod puppetry, build low-tech stages, recruit locally, and let every stop rewrite the troupe.',
    aboutAlt: 'A temporary Dongcun Xinfu stage made from a bed',
    arenaDoor: 'Complete archive on Are.na',
    instagramDoor: 'Dongcun Xinfu on Instagram',
    returnArchive: 'Return to the archive',
  },
  zh: {
    archive: '活的档案',
    skip: '跳至主要内容',
    navigation: '主导航',
    external: '外部链接',
    about: '关于剧团',
    aboutBody: '东村新妇以“不完整的临摹”工作。我们向活着的潮剧与铁枝木偶戏学习，搭建低技术舞台，沿途公开招募，让每一站重新改写剧团。',
    aboutAlt: '东村新妇用床搭建的临时戏台',
    arenaDoor: 'Are.na 整体档案',
    instagramDoor: '东村新妇 Instagram',
    returnArchive: '返回档案',
  },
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

export function useLanguage() {
  const language = useSyncExternalStore(subscribeLanguage, readLanguage, () => 'en' as const);
  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);
  return language;
}

export function LanguageSwitch({ language, beforeChange }: { language: Language; beforeChange?: () => void }) {
  const switchLanguage = () => {
    beforeChange?.();
    toggleLanguage();
  };
  return (
    <button className="language-switch" type="button" onClick={switchLanguage} aria-label={language === 'en' ? 'Switch to Chinese' : '切换到英文'}>
      <span lang="en" className={language === 'en' ? 'active' : ''}>EN</span>
      <span aria-hidden="true">/</span>
      <span lang="zh-CN" className={language === 'zh' ? 'active' : ''}>中</span>
    </button>
  );
}

export function Arrow({ direction = 'right' }: { direction?: 'right' | 'left' | 'out' }) {
  return (
    <svg className={`arrow arrow-${direction}`} viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d={direction === 'out' ? 'M5 19 23 1M9 1h14v14' : 'M1 10h25M19 3.5 26 10l-7 6.5'} />
    </svg>
  );
}

export function SiteHeader({ language, page }: { language: Language; page: 'archive' | 'about' }) {
  const labels = siteCopy[language];
  return (
    <>
      <a className="skip-link" href="#main">{labels.skip}</a>
      <header className="topbar shell" id="top">
        <a className="wordmark" href={page === 'archive' ? '#top' : '/#top'} aria-label={troupeName[language]} />
        <nav aria-label={labels.navigation}>
          {page === 'archive'
            ? <a href="#archive" aria-current="page">{labels.archive}</a>
            : <Link href="/#archive">{labels.archive}</Link>}
          <Link href="/about" aria-current={page === 'about' ? 'page' : undefined} aria-label={labels.about}>
            {language === 'en' ? <>About<span className="about-qualifier"> the troupe</span></> : labels.about}
          </Link>
        </nav>
        <LanguageSwitch language={language} />
      </header>
    </>
  );
}

function ExternalGates({ language }: { language: Language }) {
  const labels = siteCopy[language];
  return (
    <nav className="external-gates" aria-label={labels.external}>
      <a href="https://www.are.na/m4a6blpm_hc" target="_blank" rel="noreferrer">{labels.arenaDoor}<Arrow direction="out" /></a>
      <a href="https://instagram.com/dongcunxinfu?psln=MXg0enRqNm81eWN4aw%3D%3D" target="_blank" rel="noreferrer">{labels.instagramDoor}<Arrow direction="out" /></a>
    </nav>
  );
}

export function SiteFooter({ language }: { language: Language }) {
  return (
    <footer className="site-footer shell">
      <div className="footer-name">
        <span lang="zh-CN">{troupeName.zh}</span>
        <span lang="en">{troupeName.en}</span>
      </div>
      <ExternalGates language={language} />
    </footer>
  );
}
