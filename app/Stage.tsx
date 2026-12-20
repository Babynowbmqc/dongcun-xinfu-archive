'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createDrape } from './cloth';

type Phase = 'loading' | 'playing' | 'open' | 'still' | 'plain';
type Props = { language: 'zh' | 'en'; children: ReactNode; src: string; caption: string; description: string };
const timing = { pause: 150, draw: 2110, return: 740 };

export default function Stage({ language, children, src, caption, description }: Props) {
  const surface = useRef<HTMLCanvasElement>(null);
  const control = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<Phase>('loading');
  useEffect(() => {
    const canvas = surface.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const image = new Image();
    let raf = 0, progress = 0, active = false, cancelled = false;
    let drape: ReturnType<typeof createDrape> | undefined;
    const paint = (p: number) => {
      progress = p;
      drape?.render(p);
    };
    const finish = () => {
      cancelAnimationFrame(raf);
      active = false;
      paint(1);
      setPhase(reduced.matches ? 'still' : 'open');
    };
    const play = (replay: boolean) => {
      const begin = performance.now();
      const close = replay ? timing.return : 0;
      active = true;
      setPhase('playing');
      const frame = (clock: number) => {
        const time = Math.max(0, clock - begin);
        if (time >= close + timing.pause + timing.draw) return finish();
        if (time < close) {
          // Ease the take-up before the two edges meet again.
          paint(1 - Math.pow(time/close, .64));
        } else if (time < close + timing.pause) {
          if (progress > 0) paint(0);
        } else {
          paint((time - close - timing.pause)/timing.draw);
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const resize = new ResizeObserver(() => {
      drape?.resize();
      paint(progress);
    });
    const plain = () => {
      if (cancelled) return;
      image.onload = null;
      setPhase('plain');
    };
    const timeout = window.setTimeout(plain, 4000);
    image.onerror = plain;
    image.onload = () => {
      if (cancelled) return;
      window.clearTimeout(timeout);
      try {
        drape = createDrape(canvas, image);
        drape.resize();
        resize.observe(canvas);
        control.current = () => active ? finish() : play(true);
        if (reduced.matches || (location.hash && location.hash !== '#top') || window.scrollY > canvas.clientHeight) {
          finish();
        } else {
          paint(0);
          play(false);
        }
      } catch {
        plain();
      }
    };
    image.src = src;
    const onPreference = () => { if (drape) finish(); };
    reduced.addEventListener('change', onPreference);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
      resize.disconnect();
      reduced.removeEventListener('change', onPreference);
    };
  }, [src]);

  const zh = language === 'zh';
  const skip = phase === 'playing';
  return (
    <figure className="stage" data-phase={phase}>
      <div className="stage-frame">
        {children}
        <canvas aria-hidden="true" ref={surface} className="cloth" />
      </div>
      <figcaption>
        <span className="sr-only">{description}</span>
        <span className="intro">{caption}</span>
        {(phase === 'playing' || phase === 'open') &&
          <button className="draw" type="button" onClick={() => control.current()}>
            {skip ?
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 10 7-10 7zM19 5v14"/></svg> :
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h20M4 4v16h4l-2-6q5-3 5-10m9 0v16h-4l2-6q-5-3-5-10M4 14h3m10 0h3"/></svg>}
            {skip ? (zh ? '跳过开幕' : 'Skip opening') : (zh ? '再开一次' : 'Replay opening')}
          </button>}
      </figcaption>
    </figure>
  );
}
