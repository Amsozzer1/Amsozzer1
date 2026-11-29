import type { APIRoute } from 'astro';
import { groups } from '@src/components/home/_helpers/receipts.consts';
import { facts } from '@src/data/facts';
import { getPosts } from '@src/data/posts';
import { listedProjects } from '@src/data/projects';
import { postPath, routes, type RoutePath } from '@src/data/routes';
import resume from '@src/data/resume.json';
import { site } from '@src/data/site';
import { absoluteUrl } from '@src/lib/seo/meta';
import { lowerFirst } from '@src/lib/text';

const link = (name: string, path: string, note: string) =>
  `- [${name}](${absoluteUrl(path)}): ${note}`;

const routeLink = (path: RoutePath) => link(routes[path].name, path, routes[path].description);

const runs = facts.pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const dailyUsers = facts.experience.fyclabs.dailyUsers.toLocaleString('en-US');
const { everReadable, stillReadable } = facts.supabaseStudy;
const repos = facts.supabaseStudy.repos.toLocaleString('en-US');
const rlsPost = postPath('how-often-public-supabase-repos-leave-a-table-readable');
const redactorPost = postPath('writing-a-terminal-bench-task-frontier-agents-could-not-pass');

// The stack line is picked from the résumé's skills, so it fails the build instead of drifting.
const skills = resume.skills.flatMap(skill => skill.keywords);
const coreStack = site.stack;
const missing = coreStack.filter(name => !skills.includes(name));
if (missing.length > 0) throw new Error(`resume.json skills no longer list ${missing.join(', ')}`);
const [uiuc] = resume.education;
const graduated = uiuc.endDate?.slice(0, 4);
if (!graduated) throw new Error('resume.json has no graduation date for the first school');

// The projects a person can reach from the home page. The rest keep their pages and the sitemap,
// but an agent reading this list should meet the same work a person does.
const onHome = new Set(
  groups.flatMap(group => [...group.receipts, ...(group.builds ?? [])].map(item => item.href)),
);
const shownProjects = listedProjects.filter(project => onHome.has(project.path));

const tools = [
  {
    name: 'Lintel',
    url: 'https://github.com/Amsozzer1/lintel',
    note: `Replays a pull request's Supabase migrations and fails the check when the PR adds a table the anon key can read. \`npx @amsozzer/lintel migrations check\`. Browser playground: ${absoluteUrl('/lintel')}. Built after the study in ${absoluteUrl(rlsPost)}.`,
  },
  {
    name: 'firediff',
    url: 'https://github.com/Amsozzer1/firediff',
    note: 'Diffs Firestore security rules by behavior. It runs the old and new rules side by side in the Firestore emulator, sends both the same generated requests, and reports who gained or lost access, with a replayable request for each. Deterministic, no LLM, never touches a real Firebase project. CLI and GitHub Action: `npx @amsozzer/firediff base.rules head.rules`. npm: @amsozzer/firediff. Browser playground: https://firediff.amsozzer.com/.',
  },
  {
    name: 'php2shell-repo-audit',
    url: 'https://github.com/Amsozzer1/php2shell-repo-audit',
    note: `Finds every PHP version a repo declares and sorts each into ACTION REQUIRED, CHECK MANUALLY or DECLARED ≥ FIXED for CVE-2026-109618 and CVE-2026-109619 (php2shell). It never calls a repo safe. Published within days of the CVEs. CLI and GitHub Action: \`npx php2shell-repo-audit@0.1.0 path/to/repo\`. Write-up: ${absoluteUrl(postPath('finding-the-php-versions-that-need-the-php2shell-fix'))}.`,
  },
];

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} is a full-stack engineer at ${site.employer.name} in ${site.location.city}, ${site.location.region}. He builds with Claude Code every day, and much of his public work is about where AI-written code fails and the checks that catch it before production. Nothing on this site describes his work at ${site.employer.name}.`,
    '',
    `Core stack: ${coreStack.join(', ')}. UIUC CS, ${graduated}.`,
    '',
    'What the public record shows, with sources:',
    '',
    `- Where agents break: [pdf-redactor](${absoluteUrl('/projects/pdf-redactor')}), a task he wrote, ${lowerFirst(facts.pdfRedactor.status)}. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) scored 0 on all ${runs} runs. Each agent tested its own redactor, got a clean result and stopped with names still recoverable in the file. Write-up: ${absoluteUrl(redactorPost)}.`,
    `- Supabase row level security: a PR he had mostly vibe coded left one of his tables readable with the anon key. He then sampled ${repos} public Supabase repos and replayed their migrations in isolated containers. Of the repos with a commit that replayed, ${everReadable} had a table the anon key could read at some point. Of those whose latest commit replayed, ${stillReadable} still did. The write-up measures how common the leak is and does not attribute it to AI coding tools. Owners of repos still exposed were told privately before publishing: ${absoluteUrl(rlsPost)}.`,
    '- Checks he built: Lintel fails a pull request that leaves a Supabase table readable with the anon key, and firediff shows who gained or lost access when Firestore rules change. Both are under Tools below.',
    `- How he works: [How I work](${absoluteUrl('/how-i-work')}) uses this site's own repository as the example, with the AGENTS.md rules his coding agents work to and the CI gates every change passes before it deploys.`,
    '- Security response: php2shell-repo-audit, an inventory of the PHP versions a repo declares, published within days of the php2shell CVEs. Also under Tools.',
    `- Production: at FYCLabs, a single sign-on used by ${dailyUsers}+ people a day, overnight jobs that caught an insurance carrier silently dropping policy photos, and a React Native app built from zero to launch with one other engineer.`,
    "- Systems: PlusWeb, an Express-style HTTP framework in C++17 published in Microsoft's vcpkg, and AMS-X, which drives Bambu Lab printers over their local MQTT.",
    '',
    `Contact: ${site.email}.`,
    '',
    '## Reading this site as an agent',
    '',
    '- Every page has a Markdown twin. Request any page with `Accept: text/markdown` and the same URL answers in Markdown, with `Vary: Accept`. HTML responses point to the twin with `Link: <path.md>; rel="alternate"; type="text/markdown"`.',
    '- Or add `.md` to the path: /index.md for the home page, /about.md, /experience.md.',
    `- Try it: \`curl -H 'Accept: text/markdown' ${site.url}/\``,
    `- Every page in one file: ${absoluteUrl('/llms-full.txt')}. The résumé as data: ${absoluteUrl('/resume.json')} (JSON Resume 1.3.1).`,
    '- robots.txt allows every crawler, AI crawlers included.',
    '',
    '## About',
    '',
    routeLink('/about'),
    routeLink('/how-i-work'),
    '',
    '## Experience',
    '',
    routeLink('/experience'),
    link('Résumé (JSON Resume)', '/resume.json', 'the résumé as JSON Resume 1.3.1'),
    link('Résumé (PDF)', site.resumePdf, 'the same résumé as a PDF'),
    '',
    '## Tools',
    '',
    ...tools.map(tool => `- [${tool.name}](${tool.url}): ${tool.note}`),
    '',
    '## Projects',
    '',
    ...shownProjects.map(project =>
      link(project.name, project.path, `${project.tagline} Source: ${project.repo}`),
    ),
    '',
    '## Writing',
    '',
    routeLink('/writing'),
    ...posts.map(post => link(post.data.title, postPath(post.id), post.data.description)),
    '',
    '## Optional',
    '',
    routeLink('/uses'),
    routeLink('/colophon'),
    routeLink('/accessibility'),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
