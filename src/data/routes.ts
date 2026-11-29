// Relative, not through @src, so scripts/build-markdown.ts can load this file with plain Node.
import { facts } from './facts.ts';

export interface Route {
  name: string;
  title: string;
  description: string;
  schema: 'ProfilePage' | 'CollectionPage' | 'WebPage';
  card: Card;
  sources: readonly string[];
  noindex?: boolean;
  // Indexable, but kept out of llms.txt and llms-full.txt.
  unlisted?: boolean;
}

export interface Card {
  kicker: string;
  headline: string;
}

export const routes = {
  '/': {
    name: 'Home',
    title: 'Ahmed Sozzer · Full-Stack Engineer · Austin, TX',
    description:
      'Full-stack engineer in Austin. I ship startup products to production and build the checks that catch where agent-written code breaks.',
    schema: 'ProfilePage',
    card: {
      kicker: 'Austin, TX',
      headline: 'AI writes a lot of my code. I make sure it holds up in production.',
    },
    sources: [
      'src/pages/index.astro',
      'src/components/home/Hero.astro',
      'src/components/home/LeakFigure.astro',
      'src/components/home/Receipts.astro',
      'src/components/home/_helpers/receipts.consts.ts',
      'src/components/home/AboutTeaser.astro',
      'src/data/site.ts',
    ],
  },
  '/experience': {
    name: 'Experience',
    title: 'Experience · Ontic, FYCLabs, Holiday Channel, Luminii · Ahmed Sozzer',
    // scripts/build-markdown.ts loads this file under plain Node, where @src/* doesn't resolve, so
    // the figure from facts.experience.fyclabs.dailyUsers is written out here.
    description:
      'Ahmed Sozzer, full-stack engineer at Ontic. At FYCLabs: a sign-on used by 50,000+ people a day, and overnight jobs that caught a carrier dropping photos.',
    schema: 'ProfilePage',
    card: { kicker: 'Experience', headline: 'Where I\u2019ve worked, and what I shipped there.' },
    sources: ['src/pages/experience.astro', 'src/data/resume.json', 'src/data/facts.ts'],
  },
  '/projects/plusweb': {
    name: 'PlusWeb',
    title: 'PlusWeb · an Express-style HTTP framework in C++17 · Ahmed Sozzer',
    description:
      'An Express-style HTTP framework in C++17 on libuv and llhttp, benchmarked against Express on one machine. In Microsoft\u2019s vcpkg registry.',
    schema: 'WebPage',
    card: { kicker: '02 · PlusWeb', headline: 'An Express-style HTTP framework in C++17.' },
    sources: ['src/pages/projects/plusweb.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/projects/ams-x': {
    name: 'AMS-X',
    title: 'AMS-X · filament swaps past Bambu\u2019s AMS, over MQTT · Ahmed Sozzer',
    description:
      'AMS-X drives filament swaps on a Bambu Lab printer over its local MQTT, past the 4 slots (16 with the hub) of Bambu\u2019s AMS. FastAPI and Next.js.',
    schema: 'WebPage',
    card: { kicker: '03 · AMS-X', headline: 'An open modular filament system, driven over MQTT.' },
    sources: ['src/pages/projects/ams-x.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/projects/pdf-redactor': {
    name: 'pdf-redactor',
    // Under html-validate's 70-character title limit only without the name suffix.
    title: `pdf-redactor · ${facts.pdfRedactor.status}`,
    description: `${facts.pdfRedactor.status}: redact court filings so nothing under the box survives. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) scored 0 on every run.`,
    schema: 'WebPage',
    card: {
      kicker: '01 · pdf-redactor',
      headline: 'Every agent failed it with its own tests green.',
    },
    sources: ['src/pages/projects/pdf-redactor.astro', 'src/data/facts.ts'],
  },
  '/projects/mnist': {
    name: 'MNIST',
    title: 'MNIST · a convnet in plain Python · Ahmed Sozzer',
    description:
      'A convnet for handwritten digits in plain Python lists, no framework. The dense head trains and is gradient-checked. The conv layers do not train yet.',
    noindex: true,
    schema: 'WebPage',
    card: { kicker: '04 · MNIST', headline: 'A convnet in plain Python lists.' },
    sources: ['src/pages/projects/mnist.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/projects/emberlink': {
    name: 'Emberlink',
    title: 'Emberlink \u00b7 a robot video link for bad radio \u00b7 Ahmed Sozzer',
    description:
      'A one-day build with Claude Code: live video from a robot that sends less when the radio degrades, instead of falling behind. Alerts go first.',
    schema: 'WebPage',
    card: {
      kicker: '05 · Emberlink',
      headline: 'A video link that sends less when the radio is bad.',
    },
    sources: ['src/pages/projects/emberlink.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/projects/holdfast': {
    name: 'Holdfast',
    title: 'Holdfast \u00b7 tracking through blackouts and freezes \u00b7 Ahmed Sozzer',
    description:
      'A one-day build with Claude Code: a C++20 drone-video tracker that keeps each ID through blackouts, frozen frames and camera motion. Scored with TrackEval.',
    schema: 'WebPage',
    card: {
      kicker: '06 · Holdfast',
      headline: 'A tracker that keeps IDs when frames drop or freeze.',
    },
    sources: ['src/pages/projects/holdfast.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/projects/seamline': {
    name: 'Seamline',
    title: `Seamline \u00b7 one Rust core, ${facts.seamline.wasmTargets.length} WebAssembly targets \u00b7 Ahmed Sozzer`,
    description:
      'A one-day build with Claude Code: weld plans you review in 3D before a simulated cell runs them, checked by the same Rust code in the browser and server.',
    schema: 'WebPage',
    card: { kicker: '07 · Seamline', headline: 'One Rust core for the browser and the server.' },
    sources: ['src/pages/projects/seamline.astro', 'src/data/projects.ts', 'src/data/facts.ts'],
  },
  '/writing': {
    name: 'Writing',
    title: 'Writing · engineering posts and open threads · Ahmed Sozzer',
    description:
      'Posts by Ahmed Sozzer: a Terminal-Bench task agents failed, open Supabase tables in public repos, PHP after php2shell, a C++ framework against Express.',
    schema: 'CollectionPage',
    card: { kicker: 'Writing', headline: 'Write-ups, and the threads still open.' },
    sources: ['src/pages/writing/index.astro', 'src/content/writing'],
  },
  '/about': {
    name: 'About',
    title: 'About · how I got here · Ahmed Sozzer',
    description:
      'Ahmed Sozzer\u2019s road from Pakistan to a two-year college in Illinois, paid for with his own shifts, then a CS degree from UIUC and his first job.',
    schema: 'ProfilePage',
    card: { kicker: 'About', headline: 'How I got here.' },
    sources: ['src/pages/about.astro', 'src/data/facts.ts', 'src/data/resume.json'],
  },
  '/how-i-work': {
    name: 'How I work',
    title: 'How I work with coding agents, shown on this site · Ahmed Sozzer',
    description:
      'How Ahmed Sozzer works with coding agents: the AGENTS.md rules and CI gates on this site\u2019s public repo, and what a hidden test caught that theirs missed.',
    schema: 'WebPage',
    card: {
      kicker: 'How I work',
      headline: 'The rules my agents get, and the gates their code passes.',
    },
    sources: [
      'src/pages/how-i-work.astro',
      'src/components/howiwork/Excerpt.astro',
      'src/data/facts.ts',
      'AGENTS.md',
      'CLAUDE.md',
      '.github/workflows/ci.yml',
      'lighthouserc.json',
      'scripts/check-content.ts',
      'scripts/check-markdown.ts',
    ],
  },
  '/uses': {
    name: 'Uses',
    title: 'Uses · the hardware and software I work with · Ahmed Sozzer',
    description: `The laptop, benchmark box, editor, coding agent and terminal Ahmed Sozzer works with, and his ${facts.background.printers} Bambu Lab printers.`,
    schema: 'WebPage',
    card: { kicker: 'Uses', headline: 'The hardware and software I work with.' },
    sources: ['src/pages/uses.astro', 'src/data/facts.ts'],
  },
  '/colophon': {
    name: 'Colophon',
    title: 'Colophon · how this site is built · Ahmed Sozzer',
    description:
      'How amsozzer.com is built: Astro static output on Cloudflare Workers, Redaction, Uncut Sans and Monaspace type, versions, licenses and Lighthouse scores.',
    schema: 'WebPage',
    card: { kicker: 'Colophon', headline: 'How this site is built.' },
    sources: ['src/pages/colophon.astro'],
  },
  '/accessibility': {
    name: 'Accessibility',
    title: 'Accessibility · WCAG 2.2 AA statement · Ahmed Sozzer',
    description:
      'Accessibility statement for amsozzer.com: the WCAG 2.2 AA target, what the build checks, what has not been tested by hand, and how to report a problem.',
    schema: 'WebPage',
    card: { kicker: 'Accessibility', headline: 'What is checked, and what is not.' },
    sources: ['src/pages/accessibility.astro'],
  },
} as const satisfies Record<string, Route>;

export type RoutePath = keyof typeof routes;

export const defaultCard: Card = {
  kicker: 'amsozzer.com',
  headline: 'Ahmed Sozzer · Full-Stack Engineer',
};

export const isRoutePath = (path: string): path is RoutePath => Object.hasOwn(routes, path);

export const findRoute = (path: string): Route | undefined =>
  isRoutePath(path) ? routes[path] : undefined;

export const postPath = (id: string) => `/writing/${id}`;
