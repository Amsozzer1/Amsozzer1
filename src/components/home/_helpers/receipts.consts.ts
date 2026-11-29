import { facts } from '@src/data/facts';

// The closing sentence of an entry, where it points next: words, links, and a command worth
// copying, shown as code.
type Part = string | { label: string; href: string } | { code: string };

interface Receipt {
  name: string;
  href: string;
  line: string;
  next?: Part[];
  // A drawing set under the line, numbered in the order the page reads.
  figure?: { kind: 'leak'; n: number };
  example?: Example;
}

// A real run, copied from the tool's output, drawn as a detail under the line that describes it.
interface Example {
  n: number;
  caption: string;
  before: string;
  after: string;
  reportLabel: string;
  findings: string[];
}

// Smaller builds, named in one closing line of a group: a name and a few words each.
interface Build {
  name: string;
  href: string;
  what: string;
}

interface Group {
  label: string;
  receipts: Receipt[];
  builds?: Build[];
}

const { pdfRedactor } = facts;
const { services, layerWeeks, engineers, shipMonths } = facts.experience.deliveries;
const { brokenPolicies, policiesChecked, newPortals, legacyPortals, dailyUsers } =
  facts.experience.fyclabs;
const runs = pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const count = (value: number) => value.toLocaleString('en-US');

// The hero's redaction drawing is fig. 1; the figures below follow in the order the page reads.
export const groups: Group[] = [
  {
    label: 'In production',
    receipts: [
      {
        name: 'Insurance platform',
        href: '/experience#insurance',
        line: `I was the only engineer on it. The carrier was dropping our policy photos without an error, and I proved it by calling its endpoints and pulling the images back empty. Jobs now check every policy each night and resubmit what it dropped. They caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked}.`,
      },
      {
        name: 'Education sign-on',
        href: '/experience#sign-on',
        line: `One login across ${newPortals} new and ${legacyPortals} legacy portals, used by ${count(dailyUsers)}+ people a day. A separate app checks each token and whether that person can open that portal. I put the new portals on one deployment instead of a repo each.`,
      },
      {
        name: 'One client layer over five backends',
        href: '/experience#same-job',
        line: `A client’s mobile app had to talk to ${services} services, each with its own login and response shape. I put one typed layer over them instead of adding a sixth service to run, built it in ${layerWeeks} weeks, and the ${engineers} of us shipped the app in under ${shipMonths.replace('<', '')} months.`,
      },
    ],
  },
  {
    label: 'Where agents break',
    receipts: [
      {
        name: 'pdf-redactor',
        href: '/projects/pdf-redactor',
        line: `Submitted to Terminal-Bench 3, under review. The agent writes a redactor for court filings and is graded on ${pdfRedactor.documents} hidden documents, where one miss fails the run. All ${runs} runs scored 0, each with its own tests passing (fig.\u00a01).`,
        next: [
          {
            label: 'Read the write-up',
            href: '/writing/writing-a-terminal-bench-task-frontier-agents-could-not-pass',
          },
          '.',
        ],
      },
    ],
  },
  {
    label: 'Tools I built',
    receipts: [
      {
        name: 'Lintel',
        href: '/lintel',
        line: 'The check that came out of my study of public Supabase repos (fig.\u00a02). Replays a pull request’s migrations and fails when it adds a table the anon key can read. Where Supabase’s own linter flags a setting, Lintel applies the migration and seed rows to Postgres, runs that linter too, then reads every table as the public anon key to prove what it can read.',
        next: [
          { label: 'Try it in your browser', href: '/lintel' },
          ', or ',
          { label: 'read the source on GitHub', href: 'https://github.com/Amsozzer1/lintel' },
          '.',
        ],
        figure: { kind: 'leak', n: 2 },
      },
      {
        name: 'firediff',
        href: 'https://github.com/Amsozzer1/firediff',
        line: 'Runs the old and new Firestore rules in the emulator and lists who gained or lost access (fig.\u00a03). Deterministic, no LLM.',
        next: [
          'Run ',
          { code: 'npx @amsozzer/firediff' },
          ', or ',
          { label: 'try the playground', href: 'https://firediff.amsozzer.com' },
          '.',
        ],
        // From running firediff on the users rules in its own test corpus (corpus/trap-01), with
        // only the read line changed. These are the three lines it reported as gained.
        example: {
          n: 3,
          caption: 'One line changed in the users rules',
          before: 'allow read: if isOwner(uid);',
          after: 'allow read: if isSignedIn();',
          reportLabel: 'What firediff reports',
          findings: [
            'any signed-in user can now list all docs · users',
            "any signed-in user can now read another user's doc · users/{uid}",
            "any signed-in user can now read docs that don't exist yet · users/{uid}",
          ],
        },
      },
    ],
    builds: [
      {
        name: 'php2shell-repo-audit',
        href: '/writing/finding-the-php-versions-that-need-the-php2shell-fix',
        what: 'finds PHP versions that still need the php2shell fix',
      },
      { name: 'PlusWeb', href: '/projects/plusweb', what: 'a C++17 HTTP framework in vcpkg' },
      { name: 'AMS-X', href: '/projects/ams-x', what: 'drives Bambu filament changes over MQTT' },
    ],
  },
];
