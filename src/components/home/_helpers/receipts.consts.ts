import { facts } from '@src/data/facts';

interface Receipt {
  name: string;
  href: string;
  line: string;
  // An install line worth copying, shown as code.
  code?: string;
  links?: { label: string; href: string }[];
}

// Small builds that share one sentence of context instead of a line each.
interface Builds {
  line: string;
  items: { name: string; href: string; line: string }[];
}

interface Group {
  label: string;
  receipts: Receipt[];
  builds?: Builds;
}

const { pdfRedactor, supabaseStudy, plusweb } = facts;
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
        line: `I was the only engineer on it. The carrier was dropping our policy photos without an error, and I proved it by calling its endpoints and pulling the images back empty. Jobs now check every policy each night and resubmit what it dropped. They caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked}.`,
      },
      {
        name: 'Education sign-on',
        href: '/experience#sign-on',
        line: `One login across ${newPortals} new and ${legacyPortals} legacy portals, used by ${count(dailyUsers)}+ people a day. A separate app checks each token and whether that person can open that portal. I put the new portals on one deployment instead of a repo each.`,
      },
    ],
  },
  {
    label: 'Where agents break',
    receipts: [
      {
        name: 'pdf-redactor',
        href: '/projects/pdf-redactor',
        line: `Submitted to Terminal-Bench 3. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) each tested their own redactor, got a clean result and stopped with names still recoverable. All ${runs} runs scored 0.`,
        links: [
          {
            label: 'write-up',
            href: '/writing/writing-a-terminal-bench-task-frontier-agents-could-not-pass',
          },
        ],
      },
    ],
  },
  {
    label: 'Checks I built',
    receipts: [
      {
        name: 'Open Supabase tables',
        href: '/writing/how-often-public-supabase-repos-leave-a-table-readable',
        line: `Where the first check came from. I replayed the migrations of ${count(supabaseStudy.repos)} public Supabase repos: ${supabaseStudy.everReadable} of the ${supabaseStudy.replayed} that replayed had a table the anon key could read at some point, and ${supabaseStudy.stillReadable} of the ${supabaseStudy.latestReplayed} whose latest commit replayed still do.`,
      },
      {
        name: 'Lintel',
        href: 'https://github.com/Amsozzer1/lintel',
        line: 'The check that came out of it. Replays a pull request’s migrations and fails when it adds a table the anon key can read.',
        links: [{ label: 'playground', href: '/lintel' }],
      },
      {
        name: 'firediff',
        href: 'https://github.com/Amsozzer1/firediff',
        line: 'Runs the old and new Firestore rules in the emulator and lists who gained or lost access. Deterministic, no LLM.',
        code: 'npx @amsozzer/firediff',
        links: [{ label: 'playground', href: 'https://firediff.amsozzer.com' }],
      },
      {
        name: 'php2shell-repo-audit',
        href: '/writing/finding-the-php-versions-that-need-the-php2shell-fix',
        line: 'Finds every place a repo sets its PHP version and tells you which ones still need the php2shell fix. I had it out within days of the CVEs.',
        links: [{ label: 'github', href: 'https://github.com/Amsozzer1/php2shell-repo-audit' }],
      },
    ],
  },
  {
    label: 'One-day prototypes',
    receipts: [],
    builds: {
      line: 'My spec, built with Claude Code.',
      items: [
        {
          name: 'Emberlink',
          href: '/projects/emberlink',
          line: 'robot video that sends less when the radio degrades',
        },
        {
          name: 'Holdfast',
          href: '/projects/holdfast',
          line: 'a drone-video tracker that keeps IDs through blackouts and frozen frames',
        },
        {
          name: 'Seamline',
          href: '/projects/seamline',
          line: 'one Rust core checking weld plans in the browser and the server',
        },
      ],
    },
  },
  {
    label: 'Further down the stack',
    receipts: [
      {
        name: 'PlusWeb',
        href: '/projects/plusweb',
        line: `An Express-style HTTP framework in C++17, in Microsoft’s vcpkg. ${few.ratio} the throughput of Express at ${few.routes} routes.`,
      },
      {
        name: 'AMS-X',
        href: '/projects/ams-x',
        line: 'Filament swaps on a Bambu printer, planned from the sliced 3MF and driven over its local MQTT.',
      },
    ],
  },
];
