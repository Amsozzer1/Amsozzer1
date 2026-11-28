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

// Arrow keys wrap, Home and End jump, as the ARIA tabs pattern expects.
export const tabAfterKey = (key: string, index: number, count: number) => {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
};
