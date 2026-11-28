import type { Method } from '@src/components/demos/PlusWebPlayground/_helpers/plusWebPlayground.consts';

export interface Route {
  method: Method;
  pattern: string;
}

// A route never spans lines, so an unclosed quote can't swallow the routes under it.
const ROUTE = /app\.(?<verb>GET|POST|PUT|PATCH|DELETE)\(\s*"(?<pattern>[^"\n]*)"/g;

// Only app.METHOD("...") reaches the router. Anything else in the box is ignored.
export const routesFrom = (code: string): Route[] =>
  [...code.matchAll(ROUTE)].map(call => ({
    method: (call.groups?.verb ?? 'GET') as Method,
    pattern: call.groups?.pattern ?? '/',
  }));

// A line that starts a call the router would want but doesn't parse yet, usually one still being typed.
export const unparsedLines = (code: string): number[] =>
  code
    .split('\n')
    .flatMap((line, index) =>
      /\bapp\.\w+\s*\(/.test(line) && !new RegExp(ROUTE.source).test(line) ? [index + 1] : [],
    );

export const routeCount = (count: number) => `${count} ${count === 1 ? 'route' : 'routes'}`;

export const unparsedNote = (lines: number[]) => {
  if (!lines.length) return '';
  const list =
    lines.length === 1
      ? `Line ${lines[0]} isn't`
      : `Lines ${lines.slice(0, -1).join(', ')} and ${lines[lines.length - 1]} aren't`;
  return `${list} a route yet, so the router skips ${lines.length === 1 ? 'it' : 'them'}. A route reads app.GET("/path", handler).`;
};
