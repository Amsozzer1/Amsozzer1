import { facts } from '@src/data/facts';

const { supabaseStudy, php2shell } = facts;

export const latest = 3;

// What each post found, in one sentence. A post without one here falls back to its description.
export const findings: Record<string, string> = {
  'finding-the-php-versions-that-need-the-php2shell-fix': `Across ${php2shell.repos} public repos, ${php2shell.unproven} of the ${php2shell.declarations} PHP versions I labeled can’t prove which build actually runs.`,
  'how-often-public-supabase-repos-leave-a-table-readable': `A table made in a migration starts with row level security off, and ${supabaseStudy.everReadable} of the repos I could replay left one readable with the anon key.`,
  'writing-a-terminal-bench-task-frontier-agents-could-not-pass':
    'Every agent tested its own work, but its checks had the same blind spot as its search, so the tests came back clean and it stopped.',
};
