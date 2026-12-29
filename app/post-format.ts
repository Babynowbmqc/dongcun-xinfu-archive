type HtmlNode = {
  type: string;
  tagName?: string;
  properties?: { href?: unknown };
  children?: HtmlNode[];
};

type PostNode = {
  type: string;
  value?: string;
  ordered?: boolean;
  data?: { hProperties?: Record<string, unknown> };
  children?: PostNode[];
  position?: { start: { offset?: number }; end: { offset?: number } };
};

// Prose pasted from editors arrives with tab indentation (which Markdown would
// read as code blocks) and nested quote emphasis like **“**…**”**.
export function normalizeArchiveSource(value: string) {
  return value
    .replace(/^\t+/gm, '')
    .replace(/\*\*“\*\*/g, '“**')
    .replace(/\*\*”\*\*/g, '**”');
}

export function instagramPost(value: string) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    if (!['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);
    if (!match) return null;
    const canonical = `https://www.instagram.com/${match[1]}/${match[2]}/`;
    return { url: canonical, embedUrl: `${canonical}embed/`, id: match[2] };
  } catch {
    return null;
  }
}

export function paragraphInstagramPosts(node?: HtmlNode) {
  const posts = new Map<string, NonNullable<ReturnType<typeof instagramPost>>>();
  const visit = (child: HtmlNode) => {
    if (child.type === 'element' && child.tagName === 'a' && typeof child.properties?.href === 'string') {
      const post = instagramPost(child.properties.href);
      if (post) posts.set(post.url, post);
    }
    child.children?.forEach(visit);
  };
  if (node) visit(node);
  return [...posts.values()];
}

export function instagramMessageHeight(data: unknown) {
  try {
    const message = typeof data === 'string' ? JSON.parse(data) : data;
    if (!message || typeof message !== 'object' || message.type !== 'MEASURE') return null;
    const height = message.details?.height;
    return typeof height === 'number' && Number.isFinite(height) && height > 0
      ? Math.min(2000, Math.max(200, Math.ceil(height))) : null;
  } catch {
    return null;
  }
}

export function plainPostLabel(value: string) {
  return value
    .replace(/\\([\\`*{}\[\]()#+\-.!_>~])/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*#{1,6}\s*/gm, '')
    .replace(/\*\*/g, '')
    .replace(/`([^`]+)`/g, '$1');
}

export function remarkArchiveFormatting() {
  return (tree: PostNode, file: { value: unknown }) => {
    const source = String(file.value);
    const visit = (parent: PostNode) => {
      parent.children = parent.children?.flatMap((node) => {
        const offset = node.position?.start.offset;
        if (node.type === 'listItem' && parent.ordered && offset !== undefined) {
          // Markdown keeps only the first ordinal. Preserve gaps and restarts on the li itself.
          const marker = source.slice(offset, offset + 10).match(/^(\d{1,9})[.)]/);
          if (marker) {
            node.data ??= {};
            node.data.hProperties = { ...node.data.hProperties, value: Number(marker[1]) };
          }
        }
        if (node.type !== 'text' || !node.value?.includes('*')) {
          if (node.children) visit(node);
          return [node];
        }
        const raw = source.slice(node.position?.start.offset, node.position?.end.offset);
        if (/\\\*/.test(raw)) return [node];
        // Imported translations contain padded, unmatched, and repeated bold markers.
        return node.value.split(/(\*\*[^*\n]+\*\*)/g).flatMap((part): PostNode[] => {
          if (part.startsWith('**') && part.endsWith('**') && part.slice(2, -2).trim()) {
            const inner = part.slice(2, -2);
            const nodes: PostNode[] = [];
            // Whitespace padding belongs outside the emphasis, not inside it.
            const leading = /^\s+/.exec(inner)?.[0];
            const trailing = /\s+$/.exec(inner)?.[0];
            if (leading) nodes.push({ type: 'text', value: leading });
            nodes.push({ type: 'strong', children: [{ type: 'text', value: inner.trim() }] });
            if (trailing) nodes.push({ type: 'text', value: trailing });
            return nodes;
          }
          const value = part.replace(/(?:\*[ \t]*){3,}/g, '').replace(/\*\*/g, '');
          return value ? [{ type: 'text', value }] : [];
        });
      });
    };
    visit(tree);
  };
}
