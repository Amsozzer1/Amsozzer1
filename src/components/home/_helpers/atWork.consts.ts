interface Beat {
  title: string;
  credit: string;
  line: string;
  href: string;
}

export const atWork: Beat[] = [
  {
    title: 'Insurance platform',
    credit: 'sole engineer',
    line: 'Showed with direct API calls that the carrier was losing our policy photos, ran the weekly call with them, and built nightly jobs that resubmit the missing ones.',
    href: '/experience#insurance',
  },
  {
    title: 'Education sign-on',
    credit: 'sign-on mine, portals with a team',
    line: 'One login for 3 new and 4 legacy portals, used by 50,000+ people a day.',
    href: '/experience#sign-on',
  },
  {
    title: "Women's health app",
    credit: 'with one other engineer',
    line: 'Two of us took the React Native app from zero to launch. I built the onboarding and the community, front and back end.',
    href: '/experience#womens-health',
  },
];
