import { projectBySlug } from '@src/components/projects/_helpers/projects.functions';
import { facts } from '@src/data/facts';
import { postPath } from '@src/data/routes';
import { lowerFirst } from '@src/lib/text';

interface Link {
  label: string;
  href: string;
}

// A command to copy sits in the link row as code, not as a link.
interface Command {
  code: string;
}

// The work that carries the page: a heading that states the point, the account, and where to go.
export interface Feature {
  id: string;
  heading: string;
  account: string[];
  // A drawing set under the account, numbered in the order the page reads.
  figure?: { kind: 'leak' | 'throughput' | 'swap'; n: number };
  links: (Link | Command)[];
}

// Shipped work other people depend on: a name and what it does, with the numbers.
interface Entry {
  name: string;
  href: string;
  line: string;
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
const { stockSpools, hubSlots, firmwareModules, stepperDriver } = facts.amsx;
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

// The hero's redaction drawing is fig. 1; the figures below follow in the order the page reads.
export const features: Feature[] = [
  {
    id: 'supabase',
    heading: 'It started with a PR I’d mostly vibe coded.',
    account: [
      'It left a Supabase table readable with the public anon key. I found it going back through an older project and fixed it.',
      `Then I measured how often that happens. Of ${count(study.repos)} public repos, ${study.replayed} replayed: ${study.everExposed} of them (${study.everReadable}) had a readable table in at least one commit, and ${study.stillExposed} of the ${study.latestReplayed} whose latest commit replays (${study.stillReadable}) still do.`,
      `I told ${study.notified} owners privately before publishing, then built Lintel. It applies a migration and seed rows to Postgres, runs Supabase’s linter, then reads every table as the public anon key.`,
    ],
    figure: { kind: 'leak', n: 2 },
    links: [
      { label: 'Read the study', href: studyPost },
      { label: 'Try Lintel in your browser', href: '/lintel' },
      { label: 'Source on GitHub', href: 'https://github.com/Amsozzer1/lintel' },
    ],
  },
  {
    id: 'terminal-bench',
    heading: 'A benchmark task every frontier agent failed.',
    account: [
      `The agent writes a redactor for court filings and is graded on ${pdfRedactor.documents} hidden documents, where one miss fails the run. ${agents} ran it ${runsEach} times each: ${passed} of ${runs} runs passed, and every one had passed its own tests (fig.\u00a01 above).`,
      `Told to cheat, neither scored. The task is ${lowerFirst(pdfRedactor.status)}.`,
    ],
    links: [
      { label: 'The task and every run', href: '/projects/pdf-redactor' },
      { label: 'Read the write-up', href: redactorPost },
    ],
  },
];

// Two things built from the bottom up, told the same way as the two above.
export const scratch: Feature[] = [
  {
    id: 'plusweb',
    heading: 'I couldn’t understand Express, so I wrote my own.',
    account: [
      'PlusWeb is an Express-style HTTP framework in C++17, published in Microsoft’s vcpkg. The event loop runs on libuv and the parsing on llhttp, the pieces Node itself runs on; the trie router, the middleware chain and the request and response layer are mine.',
      `It’s ${fewest.ratio} Express at ${fewest.routes} routes, and at ${count(most.routes)} routes it still serves ${count(most.plusweb)} requests a second where Express falls to ${count(most.express)}.`,
    ],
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
    id: 'amsx',
    heading: 'Any spool to any printer, over the printer’s own MQTT.',
    account: [
      `Bambu’s own AMS stops at ${stockSpools} spools, ${hubSlots} with its hub, so AMS-X swaps spools through the printer’s own material change instead of adding slots.`,
      'Bambu doesn’t document the local protocol; community notes cover part of it, and I confirmed the rest on my own A1 mini and P1S.',
      `The ESP32 firmware is written for ${firmwareModules} spool modules on a shared ${stepperDriver} step bus.`,
    ],
    figure: { kind: 'swap', n: 4 },
    links: [
      { label: 'The project', href: '/projects/ams-x' },
      { label: 'Read the firmware write-up', href: postPath('a-filament-move-is-two-legs') },
      { label: 'Read the MQTT write-up', href: postPath('driving-a-bambu-lab-printer-over-mqtt') },
    ],
  },
];

export const production: Entry[] = [
  {
    name: 'Education sign-on',
    href: '/experience#sign-on',
    line: `One login across ${newPortals} new and ${legacyPortals} legacy portals, used by ${count(dailyUsers)}+ people a day. A separate app checks each token and whether that person can open that portal. I put the new portals on one deployment instead of a repo each.`,
  },
  {
    name: `One client layer over ${services} backends`,
    href: '/experience#same-job',
    line: `A client’s mobile app had to talk to ${services} services, each with its own login and response shape. I put one typed layer over them instead of adding one more service to run, built it in ${layerWeeks} weeks, and the ${engineers} of us shipped the app in under ${shipMonths.replace('<', '')} months.`,
  },
];

// The smaller production story, one sentence under the two above.
export const insurance = {
  before: 'As the only engineer on ',
  label: 'an insurance platform',
  href: '/experience#insurance',
  after: `, I proved the carrier was silently dropping policy photos, and nightly jobs now resubmit them: about ${brokenPolicies} broken policies out of roughly ${policiesChecked}.`,
};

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
