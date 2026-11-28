import { facts } from '@src/data/facts';

interface Receipt {
  name: string;
  href: string;
  line: string;
  // An install line worth copying, shown as code.
  code?: string;
  links?: { label: string; href: string }[];
}

interface Group {
  label: string;
  receipts: Receipt[];
}

const { pdfRedactor, supabaseStudy, plusweb } = facts;
const { newPortals, legacyPortals, dailyUsers } = facts.experience.fyclabs;
const runs = pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const [few] = plusweb.throughput;
const count = (value: number) => value.toLocaleString('en-US');

export const groups: Group[] = [
  {
    label: 'Where agents break',
    receipts: [
      {
        name: 'pdf-redactor',
        href: '/projects/pdf-redactor',
        line: `A Terminal-Bench 3 task. Claude Code and Codex scored 0 across ${runs} runs, and each agent believed it had passed.`,
        links: [
          {
            label: 'write-up',
            href: '/writing/writing-a-terminal-bench-task-frontier-agents-could-not-pass',
          },
        ],
      },
      {
        name: 'Open Supabase tables',
        href: '/writing/how-often-public-supabase-repos-leave-a-table-readable',
        line: `I replayed the migrations of ${count(supabaseStudy.repos)} public Supabase repos. ${supabaseStudy.everReadable} of the ones that ran left a table readable with the anon key.`,
      },
    ],
  },
  {
    label: 'Checks I built for it',
    receipts: [
      {
        name: 'Lintel',
        href: 'https://github.com/Amsozzer1/lintel',
        line: 'Replays a pull request’s migrations and fails the check when it adds a table the anon key can read.',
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
        line: 'Finds every PHP version a repo declares and says which ones need the php2shell fix. Out within days of the CVEs.',
        links: [{ label: 'github', href: 'https://github.com/Amsozzer1/php2shell-repo-audit' }],
      },
    ],
  },
  {
    label: 'In production',
    receipts: [
      {
        name: 'Education sign-on',
        href: '/experience#sign-on',
        line: `One login for ${newPortals} new and ${legacyPortals} legacy portals, used by ${count(dailyUsers)}+ people a day.`,
      },
      {
        name: 'Insurance platform',
        href: '/experience#insurance',
        line: 'Proved the carrier was silently dropping our policy photos, then built the nightly jobs that resubmit what they drop.',
      },
    ],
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
