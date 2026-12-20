export const site = {
  url: 'https://amsozzer.com',
  name: 'Ahmed Sozzer',
  givenName: 'Ahmed',
  familyName: 'Sozzer',
  alternateNames: ['Ahmed M. Sozzer', 'amsozzer'],
  jobTitle: 'AI Full-Stack Software Engineer',
  description:
    'Full-stack engineer at Ontic in Austin, working on AI agent systems. Before that I built web and mobile products for startups at FYCLabs. On my own time I build lower-level things: a C++ HTTP framework, a controller for 3D printers, and a Terminal-Bench task that Claude Code and Codex did not pass.',
  intro:
    "I'm an AI full-stack software engineer at Ontic in Austin. I make big changes safe for Fortune 500 customers: migrations, upgrades and the bugs nobody else can pin down. I do most of it with AI agents, which is also what I'm building. On my own time I build lower-level things: a C++ HTTP framework, a controller for my 3D printers, and a Terminal-Bench task.",
  email: 'ahmed@amsozzer.com',
  location: {
    city: 'Austin',
    region: 'TX',
    country: 'US',
    label: 'austin, tx',
  },
  availability: {
    open: false,
    label: 'Looking for full-stack, product or forward-deployed roles at startups',
    // The footer says where he is and that he will move, rather than a start date that
    // goes stale the moment it passes.
    relocation: 'open to relocating',
  },
  employer: {
    name: 'Ontic',
  },
  school: {
    name: 'University of Illinois Urbana-Champaign',
    url: 'https://illinois.edu',
    wikidata: 'https://www.wikidata.org/wiki/Q457281',
  },
  links: {
    github: 'https://github.com/Amsozzer1',
    linkedin: 'https://www.linkedin.com/in/amsozzer1',
    orcid: 'https://orcid.org/0009-0005-3599-6156',
    medium: 'https://medium.com/@ahmed_87029',
    devto: 'https://dev.to/amsozzer',
    call: 'https://cal.com/amsozzer',
  },
  orcid: '0009-0005-3599-6156',
  language: 'en',
  locale: 'en_US',
  resumePdf: '/resume.pdf',
  analyticsToken: '4604d8b7c03d4752b27d5baed3752359',
  knowsAbout: [
    'TypeScript',
    'React',
    'React Native',
    'Next.js',
    'Node.js',
    'PostgreSQL',
    'Prisma',
    'Google Cloud Platform',
    'AWS Amplify',
    'CI/CD',
    'Python',
    'FastAPI',
    'C++17',
    'libuv',
    'MQTT',
  ],
} as const;
