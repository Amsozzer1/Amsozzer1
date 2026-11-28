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
}

const HANG = /^(\s*(?:(?:[-*+>]|\d+\.)\s+)?)(.*)$/;

export const twinLines = (body: string): TwinLine[] =>
  body.split('\n').map(line => {
    const [, hang = '', text = line] = HANG.exec(line) ?? [];
    return { hang, text, heading: /^\s*#{1,6} /.test(line) };
  });

// Arrow keys wrap, Home and End jump, as the ARIA tabs pattern expects.
export const tabAfterKey = (key: string, index: number, count: number) => {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
};
