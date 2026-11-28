export const MARKDOWN = 'text/markdown';

export const PARAM = 'as';

export const readers = ['person', 'agent'] as const;

export type Reader = (typeof readers)[number];

// The headers that make this negotiation rather than a second URL. Anything else the host adds
// (dates, cache ids) says nothing about the page.
export const shownHeaders = ['content-type', 'vary', 'x-markdown-tokens', 'link'] as const;

export const curlLine = (url: string) => `curl -H 'Accept: ${MARKDOWN}' ${url}`;
