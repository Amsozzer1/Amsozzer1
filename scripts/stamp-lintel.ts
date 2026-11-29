import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

// The playground is vendored as static files, so Astro never renders its title block. Without
// this step it carries the playground's own commit and vendoring date, labelled as such; with it,
// the same revision and date as every other sheet of the site.
const FILE = 'dist/lintel/index.html';
const MARKED = /<!-- revision:[^>]*-->[\s\S]*?<!-- \/revision -->/;

const git = (...args: string[]) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};

const revision = git('rev-parse', '--short', 'HEAD');
const revisedAt = git('log', '-1', '--format=%cI', 'HEAD') || new Date().toISOString();

const html = readFileSync(FILE, 'utf8');
if (!MARKED.test(html)) {
  process.stderr.write(`${FILE} has no revision markers to stamp\n`);
  process.exit(1);
}

const cells = [
  `<div class="cell cell-rev"><dt><abbr title="Revision">Rev</abbr></dt><dd>${revision ? `<code>${revision}</code>` : 'local'}</dd></div>`,
  `<div class="cell cell-rev-date"><dt><abbr title="Revision">Rev</abbr> date</dt><dd class="tabular"><time datetime="${revisedAt}">${revisedAt.slice(0, 10)}</time></dd></div>`,
].join('\n            ');

writeFileSync(FILE, html.replace(MARKED, cells));
