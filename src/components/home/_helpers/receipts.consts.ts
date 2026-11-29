import { projectBySlug } from '@src/components/projects/_helpers/projects.functions';
import { facts } from '@src/data/facts';
import { postPath } from '@src/data/routes';

interface Link {
  label: string;
  href: string;
}

// A command to copy sits in the link row as code, not as a link.
interface Command {
  code: string;
}

// The three beats every entry on the page tells, in this order, each under its small label.
export const beatLabels = { problem: 'Problem', did: 'What I did', result: 'Result' } as const;

export type Beats = Record<keyof typeof beatLabels, string>;

// The work that carries the page: a heading that states the point, the three beats, and where to go.
export interface Feature {
  id: string;
  heading: string;
  beats: Beats;
  // A drawing set after the result, numbered in the order the page reads.
  figure?: { kind: 'leak' | 'redaction' | 'throughput' | 'swap'; n: number };
  links: (Link | Command)[];
}

// Shipped work other people depend on: a name and the same three beats, a sentence each.
interface Entry {
  id: string;
  name: string;
  href: string;
  beats: Beats;
}

// One row of the hero's index: a number, what it means in plain words, and the section that tells it.
interface Highlight {
  value: string;
  what: string;
  href: string;
}

// A build worth naming, said in one line.
interface Build {
  name: string;
  href: string;
  what: string;
}

const study = facts.supabaseStudy;
const { pdfRedactor } = facts;
const { services, layerWeeks, engineers, shipMonths } = facts.experience.deliveries;
const { brokenPolicies, policiesChecked, newPortals, legacyPortals, dailyUsers } =
  facts.experience.fyclabs;
const [fewest, , most] = facts.plusweb.throughput;
const { stockSpools, hubSlots, firmwareModules, benchMotors } = facts.amsx;
const plusweb = projectBySlug('plusweb');
const count = (value: number) => value.toLocaleString('en-US');

const runs = pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const passed = pdfRedactor.attempts.reduce(
  (total, attempt) => total + (attempt.score > 0 ? attempt.runs : 0),
  0,
);
const runsEach = pdfRedactor.attempts[0].runs;
// "Claude Code, Opus 5.5, max effort" reads as "Claude Code (Opus 5.5)".
const agents = pdfRedactor.attempts
  .map(({ agent }) => {
    const [harness, model] = agent.split(', ');
    return `${harness} (${model})`;
  })
  .join(' and ');

const studyPost = postPath('how-often-public-supabase-repos-leave-a-table-readable');
const redactorPost = postPath('writing-a-terminal-bench-task-frontier-agents-could-not-pass');

// Every id the hero's index links to, so a row and the section it names can't drift apart.
const ids = {
  supabase: 'supabase',
  terminalBench: 'terminal-bench',
  plusweb: 'plusweb',
  amsx: 'ams-x',
  production: 'in-production',
} as const;

export const productionId = ids.production;

// Figures are numbered in the order the page reads, from the first feature down.
export const features: Feature[] = [
  {
    id: ids.supabase,
    heading: 'It started with a PR I’d mostly vibe coded.',
    beats: {
      problem:
        'A Supabase app reads its database straight from the browser, using a key anyone can see in the page’s code. A table created in a migration file is readable with that key unless you switch on row level security, and one of my own mostly vibe-coded PRs shipped a table without it.',
      did: `I fixed it, then measured how common it is: I replayed the migration history of ${count(study.repos)} public Supabase repos into throwaway databases and checked every table, commit by commit. Then I built Lintel, a check that applies a migration to a real Postgres, runs Supabase’s own linter, and reads every table with the public key, so a PR like mine fails CI.`,
      result: `${study.everExposed} of the ${study.replayed} repos that replayed (${study.everReadable}) had a table anyone could read at some point, and ${study.stillExposed} of the ${study.latestReplayed} whose latest commit replays (${study.stillReadable}) still do. I told ${study.notified} owners privately before publishing.`,
    },
    figure: { kind: 'leak', n: 1 },
    links: [
      { label: 'Read the study', href: studyPost },
      { label: 'Try Lintel in your browser', href: '/lintel' },
      { label: 'Source on GitHub', href: 'https://github.com/Amsozzer1/lintel' },
    ],
  },
  {
    id: ids.terminalBench,
    heading: 'I wrote a benchmark task every frontier agent failed.',
    beats: {
      problem:
        'Coding agents test their own work, and a passing test isn’t the same as working code. Court filings show the cost: a name gets a black box drawn over it while the text is still in the file.',
      did: `I wrote a task for Terminal-Bench, a public benchmark of hard command-line tasks for AI agents: build a redactor for court-filing PDFs so nothing under the box can be recovered and nothing else on the page changes. The rules are all stated; the ${pdfRedactor.documents} hidden documents include cases no sample shows.`,
      result: `${agents} ran it ${runsEach} times each and ${passed} of ${runs} runs passed, though each wrote about ${count(pdfRedactor.toolLines)} lines and its own tests said it was done. ${pdfRedactor.status}.`,
    },
    figure: { kind: 'redaction', n: 2 },
    links: [
      { label: 'The task and every run', href: '/projects/pdf-redactor' },
      { label: 'Read the write-up', href: redactorPost },
    ],
  },
];

// Two things built from the bottom up, told the same way as the two above.
export const scratch: Feature[] = [
  {
    id: ids.plusweb,
    heading: 'I couldn’t understand Express, so I wrote my own.',
    beats: {
      problem:
        'Everything at my last job ran on Express, the standard Node web framework, and I could use it without being able to say what it did underneath.',
      did: 'I wrote an Express-style HTTP framework in C++17: the router, the middleware chain and the request and response layer, on libuv and llhttp, the same two pieces Node runs on. Building it showed me Express finds a route by scanning its list in order, so it slows down as an app grows; mine looks routes up in a tree. It’s published in Microsoft’s vcpkg.',
      result: `${fewest.ratio} Express’s throughput at ${fewest.routes} routes. At ${count(most.routes)} routes it still serves ${count(most.plusweb)} requests a second; Express serves ${count(most.express)}.`,
    },
    figure: { kind: 'throughput', n: 3 },
    links: [
      { label: 'The project', href: plusweb.path },
      {
        label: 'Read the write-up',
        href: postPath('i-could-not-understand-express-so-i-wrote-my-own'),
      },
      ...(plusweb.registry ? [{ code: plusweb.registry.install }] : []),
    ],
  },
  {
    id: ids.amsx,
    heading: 'Any spool to any printer, over the printer’s own MQTT.',
    beats: {
      problem: `Bambu’s own AMS holds ${stockSpools} slots, ${hubSlots} with its hub. Past that, every material change means a person standing at the printer.`,
      did: `AMS-X is a server that reads the sliced print job, knows which layer needs which material, and drives the printer’s own material change over its local MQTT connection, which Bambu doesn’t document; community notes cover part of it and I confirmed the rest on my own A1 mini and P1S. The ESP32 firmware is written for ${firmwareModules} spool modules on one shared stepper bus.`,
      result: `The protocol side runs. The spool module turns ${benchMotors} motors on a desk; until it’s mounted, a person does the swap step through the same interface. Loading works on the bench, unloading doesn’t yet.`,
    },
    figure: { kind: 'swap', n: 4 },
    links: [
      { label: 'The project', href: '/projects/ams-x' },
      { label: 'Read the firmware write-up', href: postPath('a-filament-move-is-two-legs') },
      { label: 'Read the MQTT write-up', href: postPath('driving-a-bambu-lab-printer-over-mqtt') },
    ],
  },
];

const months = shipMonths.replace('<', '');

export const production: Entry[] = [
  {
    id: 'sign-on',
    name: 'Education sign-on',
    href: '/experience#sign-on',
    beats: {
      problem: `An education client had ${legacyPortals} legacy portals and needed ${newPortals} new ones, each with its own login.`,
      did: `One sign-on in front of all ${legacyPortals + newPortals}, with a separate app that checks each token and whether that person can open that portal; the new portals share one deployment.`,
      result: `${count(dailyUsers)}+ people use it every day.`,
    },
  },
  {
    id: 'client-layer',
    name: `One client layer over ${services} backends`,
    href: '/experience#same-job',
    beats: {
      problem: `A client’s mobile app had to talk to ${services} services, each with its own login and response shape.`,
      did: `One typed layer over all ${services} instead of another service to run, built in ${layerWeeks} weeks.`,
      result: `The ${engineers} of us shipped the app in under ${months} months.`,
    },
  },
];

// The smaller production story, told in one line under the two above, in the same order.
export const insurance = {
  label: 'Insurance platform',
  href: '/experience#insurance',
  after: `: a carrier was silently dropping our policy photos, with no error. I proved it by pulling the images back empty, then wrote nightly jobs that re-check every policy and resubmit; they caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked}.`,
};

// The hero's index: the strongest results, each linking down to the section that tells it.
export const highlights: Highlight[] = [
  {
    value: study.everReadable,
    what: `of ${study.replayed} public Supabase repos left a table readable by anyone.`,
    href: `#${ids.supabase}`,
  },
  {
    value: `${passed}\u00a0of\u00a0${runs}`,
    what: 'frontier-agent runs passed a benchmark task I wrote.',
    href: `#${ids.terminalBench}`,
  },
  {
    value: fewest.ratio,
    what: 'Express’s throughput, from a C++ framework I wrote.',
    href: `#${ids.plusweb}`,
  },
  {
    value: `${count(dailyUsers)}+`,
    what: 'people a day sign in through a sign-on I built.',
    href: `#${ids.production}`,
  },
];

export const builds: Build[] = [
  {
    name: 'firediff',
    href: 'https://github.com/Amsozzer1/firediff',
    what: 'Lists who gained or lost access between 2 versions of Firestore rules. On npm, runs in CI.',
  },
  {
    name: 'php2shell-repo-audit',
    href: postPath('finding-the-php-versions-that-need-the-php2shell-fix'),
    what: 'Finds the PHP versions a repo declares that still need the php2shell fix.',
  },
];

// llms.txt lists the projects a person can reach from the home page, read from here.
export const groups = [
  {
    label: 'Home',
    receipts: [
      ...[...features, ...scratch].flatMap(feature =>
        feature.links.filter((link): link is Link => 'href' in link),
      ),
      ...production,
      insurance,
    ],
    builds,
  },
];
