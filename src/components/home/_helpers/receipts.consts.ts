import { facts } from '@src/data/facts';

interface Receipt {
  name: string;
  href: string;
  line: string;
  // An install line worth copying, shown as code.
  code?: string;
  links?: { label: string; href: string }[];
}

// A case told in three beats instead of one line, for the claim the hero makes.
interface Case {
  name: string;
  href: string;
  role: string;
  beats: { label: string; text: string }[];
}

interface Group {
  label: string;
  cases?: Case[];
  receipts: Receipt[];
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
    cases: [
      {
        name: 'Insurance platform',
        href: '/experience#insurance',
        role: 'I was the only engineer on it.',
        beats: [
          {
            label: 'At stake',
            text: 'Policies whose photos had gone missing at the carrier, with nothing on our side to say so.',
          },
          {
            label: 'What I found',
            text: 'I called its endpoints directly and pulled the images back. Most were empty, so the carrier was dropping our photos without an error.',
          },
          {
            label: 'Every night now',
            text: `Jobs re-check every policy against the carrier and resubmit what it dropped. They caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked}.`,
          },
        ],
      },
    ],
    receipts: [
      {
        name: 'Education sign-on',
        href: '/experience#sign-on',
        line: `One login for ${newPortals} new and ${legacyPortals} legacy portals, used by ${count(dailyUsers)}+ people a day.`,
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
    label: 'A leak I measured, and the checks I built',
    receipts: [
      {
        name: 'Open Supabase tables',
        href: '/writing/how-often-public-supabase-repos-leave-a-table-readable',
        line: `I replayed the migrations of ${count(supabaseStudy.repos)} public Supabase repos. ${supabaseStudy.everReadable} of the ones that ran left a table readable with the anon key, and I wrote to the owners before publishing.`,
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
        line: 'An inventory of every PHP version a repo declares, and which ones need the php2shell fix. Out within days of the CVEs.',
        links: [{ label: 'github', href: 'https://github.com/Amsozzer1/php2shell-repo-audit' }],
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
