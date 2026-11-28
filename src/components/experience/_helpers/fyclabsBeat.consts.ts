import { facts } from '@src/data/facts';

const { brokenPolicies, policiesChecked, newPortals, legacyPortals, dailyUsers, phenotypes } =
  facts.experience.fyclabs;

const count = (value: number) => value.toLocaleString('en-US');

export interface Track {
  id: string;
  // Matches the track name in resume.json, which carries the stack line.
  name: string;
  heading?: string;
  // The balloon number the hero's before-and-after rows point at, when one of them does.
  callout?: number;
  paragraphs: string[];
}

export const tracks: Track[] = [
  {
    id: 'insurance',
    name: 'Insurance platform',
    callout: 1,
    heading: 'The carrier was dropping our photos',
    paragraphs: [
      'I was the only engineer on the platform. I called the carrier’s endpoints directly in Postman, POST and GET, and went through the whole response, which listed every image attached to a policy. When I pulled the images themselves, most were empty structures with nothing stored in them, so the carrier was silently dropping the photos we sent. After that I ran the weekly call with the carrier myself.',
      `On our side, I built overnight BullMQ jobs that re-check every policy against the carrier and resubmit whatever it dropped. They caught about ${brokenPolicies} broken policies out of roughly ${policiesChecked} that nobody had noticed, and anything odd now emails the team with its logs.`,
      'I found the slow queries with EXPLAIN ANALYZE and fixed them with composite indexes and raw SQL.',
    ],
  },
  {
    id: 'sign-on',
    name: 'Education network single sign-on',
    callout: 2,
    paragraphs: [
      `One login across ${newPortals} new portals and ${legacyPortals} legacy ones, used by ${count(dailyUsers)}+ students, teachers, principals, district leaders and admins a day. The sign-on is its own Next.js app: it checks each Firebase-signed token with Firebase, confirms the user can open that portal, and redirects them in.`,
      'The plan was a repo per portal. The portals share one theme, so I argued for one monorepo, and the team went with it. I built it on a single Amplify deployment where subdomains split each portal’s routes.',
    ],
  },
  {
    id: 'womens-health',
    name: 'Women’s health app',
    paragraphs: [
      `With one other engineer, I built the React Native app from zero to launch, and I owned it after. The client came back for a second phase. I built the onboarding, front and back end, that places each user in one of ${phenotypes} phenotypes, and the community where doctors, other users and an AI bot steered by the lead doctor answer each post.`,
    ],
  },
];

export const alsoAtFyclabs =
  'On other client projects I wired GoHighLevel, Zoho and HubSpot into their backends over REST and webhooks, and set up CI/CD on GCP. I shipped to production several times a week.';
