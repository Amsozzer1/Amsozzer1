import {
  readers,
  shownHeaders,
  type Reader,
} from '@src/components/demos/AgentView/_helpers/agentView.consts';

export const isReader = (value: string | undefined): value is Reader =>
  readers.some(reader => reader === value);

export const headerLines = (headers: Headers) =>
  shownHeaders
    .flatMap(name => {
      const value = headers.get(name);
      return value ? [`${name}: ${value}`] : [];
    })
    .join('\n');

export interface TwinParts {
  frontmatter?: string;
  fields: string[];
  body: string;
}

// The YAML block at the top is what an agent indexes and a person skims past, so it is split off
// to be folded, not dropped.
export const splitTwin = (text: string): TwinParts => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) return { fields: [], body: text.trim() };
  return {
    frontmatter: match[0].trimEnd(),
    fields: match[1].split('\n').flatMap(line => /^([\w-]+):/.exec(line)?.[1] ?? []),
    body: text.slice(match[0].length).trim(),
  };
};

export interface TwinLine {
  // Indent and list marker, kept apart so a wrapped item lines up under its own text.
  hang: string;
  text: string;
  heading: boolean;
  // Inside a fenced block: shown as written, with no headings or links read into it.
  code: boolean;
}

const HANG = /^(\s*(?:(?:[-*+>]|\d+\.)\s+)?)(.*)$/;
const FENCE = /^\s*```/;

export const twinLines = (body: string): TwinLine[] => {
  let fenced = false;
  return body.split('\n').map(line => {
    const fence = FENCE.test(line);
    const code = fenced || fence;
    if (fence) fenced = !fenced;
    if (code) return { hang: '', text: line, heading: false, code };
    const [, hang = '', text = line] = HANG.exec(line) ?? [];
    return { hang, text, heading: /^\s*#{1,6} /.test(line), code };
  });
};

export type InlinePart =
  { kind: 'text'; text: string } | { kind: 'link'; label: string; target: string; href: string };

// Only links a reader would expect from this page: its own pages, mail and https. Anything else
// (javascript:, data:, plain http elsewhere) stays visible as text and is never followed.
export const safeHref = (target: string, origin: string) => {
  try {
    const url = new URL(target, origin);
    const allowed =
      url.protocol === 'mailto:' || url.protocol === 'https:' || url.origin === origin;
    return allowed ? url.href : undefined;
  } catch {
    return undefined;
  }
};

const LINK = /\[([^\]\n]+)\]\(([^()\s]+)\)/g;

// Code spans are split off first, so a bracket inside backticks is never read as a link.
export const inlineParts = (text: string, origin: string): InlinePart[] =>
  text.split(/(`[^`]*`)/).flatMap((chunk, index): InlinePart[] => {
    if (index % 2) return [{ kind: 'text', text: chunk }];
    const parts: InlinePart[] = [];
    let last = 0;
    for (const match of chunk.matchAll(LINK)) {
      const [raw, label, target] = match;
      const href = safeHref(target, origin);
      if (!href) continue;
      if (match.index > last) parts.push({ kind: 'text', text: chunk.slice(last, match.index) });
      parts.push({ kind: 'link', label, target, href });
      last = match.index + raw.length;
    }
    if (last < chunk.length) parts.push({ kind: 'text', text: chunk.slice(last) });
    return parts;
  });

// Arrow keys wrap, Home and End jump, as the ARIA tabs pattern expects.
export const tabAfterKey = (key: string, index: number, count: number) => {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
};
