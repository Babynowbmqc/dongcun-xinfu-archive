import { memo, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { instagramMessageHeight, instagramPost, normalizeArchiveSource, paragraphInstagramPosts, remarkArchiveFormatting } from './post-format';
import { Arrow, type Language } from './site';

function InstagramPreview({ post, language }: { post: NonNullable<ReturnType<typeof instagramPost>>; language: Language }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(680);
  useEffect(() => {
    const resize = (event: MessageEvent) => {
      if (event.origin !== 'https://www.instagram.com' || event.source !== frame.current?.contentWindow) return;
      const measured = instagramMessageHeight(event.data);
      if (measured !== null) setHeight(measured);
    };
    window.addEventListener('message', resize);
    return () => window.removeEventListener('message', resize);
  }, []);

  return (
    <figure className="instagram-preview">
      <iframe ref={frame} src={post.embedUrl} title={`Instagram · ${post.id}`} loading="lazy" allowFullScreen
        style={{ height }} allow="encrypted-media; picture-in-picture" referrerPolicy="no-referrer" />
      <figcaption>
        <a href={post.url} target="_blank" rel="noreferrer">
          {language === 'zh' ? '在 Instagram 查看' : 'View on Instagram'}<Arrow direction="out" />
        </a>
      </figcaption>
    </figure>
  );
}

export const PostText = memo(function PostText({ value, language, className = '' }: { value: string; language: Language; className?: string }) {
  return (
    <div className={`post-content ${className}`.trim()}>
      <Markdown skipHtml remarkPlugins={[remarkGfm, remarkArchiveFormatting]} components={{
        h1: ({ children }) => <h3>{children}</h3>,
        h2: ({ children }) => <h4>{children}</h4>,
        h3: ({ children }) => <h5>{children}</h5>,
        h4: ({ children }) => <h6>{children}</h6>,
        h5: ({ children }) => <h6>{children}</h6>,
        h6: ({ children }) => <h6>{children}</h6>,
        a: ({ href, children }) => href ? (
          <a href={href} target="_blank" rel="noreferrer">
            {instagramPost(href) && String(children) === href ? 'Instagram' : children}
          </a>
        ) : <span>{children}</span>,
        p: ({ children, node }) => (
          <>
            <p>{children}</p>
            {paragraphInstagramPosts(node).map((post) => (
              <InstagramPreview key={post.url} post={post} language={language} />
            ))}
          </>
        ),
        table: ({ children }) => <div className="post-table"><table>{children}</table></div>,
      }}>{normalizeArchiveSource(value)}</Markdown>
    </div>
  );
});
