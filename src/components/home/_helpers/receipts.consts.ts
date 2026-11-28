import { facts } from '@src/data/facts';

interface Receipt {
  name: string;
  href: string;
  line: string;
  // An install line worth copying, shown as code.
  code?: string;
  links?: { label: string; href: string }[];
  // A drawing set under the line, numbered in the order the page reads.
  figure?: { kind: 'redaction' | 'leak'; n: number };
  example?: Example;
}

// A real run, copied from the tool's output, drawn as a detail under the line that describes it.
interface Example {
  label: string;
  caption: string;
  before: string;
  after: string;
  reportLabel: string;
  findings: string[];
}

// A smaller build: a name and a few words, no paragraph.
interface Build {
  name: string;
  href: string;
  line: string;
}

interface Group {
  label: string;
  // Context the whole group shares, set under its label so no item has to repeat it.
  note?: string;
  receipts: Receipt[];
  builds?: Build[];
}

const { pdfRedactor, plusweb } = facts;
const { services, layerWeeks, engineers, shipMonths } = facts.experience.deliveries;
const { brokenPolicies, policiesChecked, newPortals, legacyPortals, dailyUsers } =
  facts.experience.fyclabs;
const runs = pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const [few] = plusweb.throughput;
const count = (value: number) => value.toLocaleString('en-US');

export const groups: Group[] = [
  {
    label: 'In production',
    receipts: [
      {
        name: 'Insurance platform',
        href: '/experience#insurance',
        line: `I was the only engineer on it. The carrier was dropping our policy photos without an error, and I proved it by calling its endpoints and pulling the images back empty. Jobs now check every policy each night and resubmit what it dropped. They caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked} (fig.\u00a01).`,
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
        line: `Submitted to Terminal-Bench 3. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) each tested their own redactor, got a clean result and stopped with names still recoverable (fig.\u00a02). All ${runs} runs scored 0.`,
        links: [
          {
            label: 'write-up',
            href: '/writing/writing-a-terminal-bench-task-frontier-agents-could-not-pass',
          },
        ],
        figure: { kind: 'redaction', n: 2 },
      },
    ],
  },
  {
    label: 'Tools I built',
    receipts: [
      {
        name: 'Lintel',
        href: '/lintel',
        line: 'The check that came out of my study of public Supabase repos (fig.\u00a03). Replays a pull request’s migrations and fails when it adds a table the anon key can read.',
        links: [
          { label: 'try it in your browser', href: '/lintel' },
          { label: 'github', href: 'https://github.com/Amsozzer1/lintel' },
        ],
        figure: { kind: 'leak', n: 3 },
      },
      {
        name: 'firediff',
        href: 'https://github.com/Amsozzer1/firediff',
        line: 'Runs the old and new Firestore rules in the emulator and lists who gained or lost access (fig.\u00a04). Deterministic, no LLM.',
        code: 'npx @amsozzer/firediff',
        links: [{ label: 'playground', href: 'https://firediff.amsozzer.com' }],
        // From running firediff on the users rules in its own test corpus (corpus/trap-01), with
        // only the read line changed. These are the three lines it reported as gained.
        example: {
          label: 'fig.\u00a04',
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
      {
        name: 'php2shell-repo-audit',
        href: '/writing/finding-the-php-versions-that-need-the-php2shell-fix',
        line: 'Finds where a repo sets its PHP version and tells you which ones still need the php2shell fix. I had it out within days of the CVEs.',
        links: [{ label: 'github', href: 'https://github.com/Amsozzer1/php2shell-repo-audit' }],
      },
    ],
  },
  {
    label: 'One-day prototypes',
    note: 'Specs I wrote, each built with Claude Code in a day.',
    receipts: [],
    builds: [
      {
        name: 'Emberlink',
        href: '/projects/emberlink',
        line: 'robot video that sends less when the radio degrades',
      },
      {
        name: 'Holdfast',
        href: '/projects/holdfast',
        line: 'drone-video tracking that keeps IDs through blackouts',
      },
      {
        name: 'Seamline',
        href: '/projects/seamline',
        line: 'one Rust core checking weld plans in browser and server',
      },
    ],
  },
  {
    label: 'Further down the stack',
    receipts: [],
    builds: [
      {
        name: 'PlusWeb',
        href: '/projects/plusweb',
        line: `a C++17 HTTP framework in vcpkg, ${few.ratio} Express’s throughput at ${few.routes} routes`,
      },
      {
        name: 'AMS-X',
        href: '/projects/ams-x',
        line: 'drives a Bambu printer’s filament changes over its local MQTT',
      },
    ],
  },
];
