'use client';

import { Arrow, SiteFooter, SiteHeader, siteCopy, useLanguage } from '../site';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

export default function AboutContent() {
  const language = useLanguage();
  const labels = siteCopy[language];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <SiteHeader language={language} page="about" />
      <main className="shell about-page" id="main" tabIndex={-1}>
        <section className="about" aria-labelledby="about-title">
          <div className="about-copy">
            <h1 id="about-title" ref={heading} tabIndex={-1}>{labels.about}</h1>
            <p>{labels.aboutBody}</p>
            <Link className="about-return" href="/#archive">{labels.returnArchive}<Arrow /></Link>
          </div>
          <img src="/arena/bed-stage.jpg" alt={labels.aboutAlt} width={1200} height={800} fetchPriority="high" />
        </section>
      </main>
      <SiteFooter language={language} />
    </>
  );
}
