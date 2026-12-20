import { count, spell } from '@src/components/projects/_helpers/projects.functions';
import { facts } from '@src/data/facts';

interface HomeProject {
  name: string;
  line: string;
  figure: string;
  href: string;
  repo: string;
}

const { plusweb, pdfRedactor, supabaseStudy, php2shell, amsx } = facts;
const fewestRoutes = plusweb.throughput[0];
const mostRoutes = plusweb.throughput[plusweb.throughput.length - 1];
const runs = pdfRedactor.attempts.reduce((sum, attempt) => sum + attempt.runs, 0);

export const homeProjects: HomeProject[] = [
  {
    name: 'PlusWeb',
    line: 'An Express-style HTTP framework in C++17, in Microsoft’s vcpkg.',
    figure: `About ${count(Math.round(mostRoutes.plusweb / 1_000) * 1_000)} requests a second on one core, flat from ${fewestRoutes.routes} routes to ${count(mostRoutes.routes)}.`,
    href: '/projects/plusweb',
    repo: 'https://github.com/Amsozzer1/PlusWeb',
  },
  {
    name: 'pdf-redactor',
    line: 'A Terminal-Bench 3 task: redact court filings so nothing under the box is recoverable.',
    figure: `Opus 5.5 and GPT-6 Sol scored 0 on all ${spell(runs)} of my runs.`,
    href: '/projects/pdf-redactor',
    repo: 'https://github.com/Amsozzer1/tb3-pdf-redactor',
  },
  {
    name: 'Lintel',
    line: 'Checks Supabase migrations in a pull request for tables the anon key can read.',
    figure: `${supabaseStudy.everReadable} of ${count(supabaseStudy.repos)} public repos left a table readable by the anon key.`,
    href: '/writing/how-often-public-supabase-repos-leave-a-table-readable',
    repo: 'https://github.com/Amsozzer1/lintel',
  },
  {
    name: 'php2shell-repo-audit',
    line: 'Finds the PHP versions a repo declares and sorts them by what needs the php2shell fix.',
    figure: `Found ${php2shell.found} of ${php2shell.declarations} version declarations, where grep found ${php2shell.grepFound}.`,
    href: '/writing/finding-the-php-versions-that-need-the-php2shell-fix',
    repo: 'https://github.com/Amsozzer1/php2shell-repo-audit',
  },
  {
    name: 'AMS-X',
    line: 'Automatic filament swaps for Bambu printers, driven over their local MQTT.',
    figure: `Built for ${spell(amsx.designedSpools)} spools on one ESP32, tested with ${spell(amsx.testedSpools)} on an A1 mini and a P1S.`,
    href: '/projects/ams-x',
    repo: 'https://github.com/Amsozzer1/AMS',
  },
];
