import { facts } from '@src/data/facts';
import { lowerFirst } from '@src/lib/text';

export type ProjectSlug =
  'plusweb' | 'ams-x' | 'pdf-redactor' | 'mnist' | 'emberlink' | 'holdfast' | 'seamline';

export interface Project {
  slug: ProjectSlug;
  path: `/projects/${ProjectSlug}`;
  number: string;
  name: string;
  kind: string;
  tagline: string;
  summary: string;
  specs: { label: string; value: string }[];
  cta: string;
  // Off the projects list on the home page. The page stays live and in the sitemap, so a
  // direct link and a search still reach it.
  unlisted?: boolean;
  // A hosted thing a reader can open without installing anything.
  demo?: string;
  // Where it is published, if anywhere. The page and the JSON-LD both read this, so the
  // install line cannot drift from the one in the graph.
  registry?: { name: string; install: string; url: string };
  // Post ids, newest first. Titles are resolved from the collection so a retitled
  // post cannot leave a stale label behind here.
  writing?: string[];
  repo: string;
  stack: string[];
  programmingLanguage: string[];
  license?: string;
  runtimePlatform: string[];
}

const { mnist, pdfRedactor, emberlink, holdfast, seamline } = facts;
const redactorRuns = pdfRedactor.attempts.reduce((total, attempt) => total + attempt.runs, 0);
const count = (value: number) => value.toLocaleString('en-US');

export const projects: Project[] = [
  {
    slug: 'pdf-redactor',
    path: '/projects/pdf-redactor',
    number: '01',
    name: 'pdf-redactor',
    kind: 'a benchmark task',
    tagline: `A task ${lowerFirst(pdfRedactor.status)}. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) failed it on every run, each sure it had passed.`,
    summary: `A task ${lowerFirst(pdfRedactor.status)}: redact court filings so nothing under the box is recoverable and nothing else changes. Claude Code (Opus 5.5) and Codex (GPT-6 Sol) scored 0 on all ${redactorRuns} runs. Each agent tested its own redactor, got a clean result, and stopped with names still recoverable.`,
    specs: [
      { label: 'graded on', value: `${pdfRedactor.documents} hidden documents, one miss fails` },
      { label: 'given', value: `a written policy and ${pdfRedactor.samples} sample filings` },
      {
        label: 'agents',
        value: `Claude Code (Opus 5.5) and Codex (GPT-6 Sol), ${pdfRedactor.attempts[0].runs} runs each`,
      },
      {
        label: 'best run',
        value: `${Math.max(...pdfRedactor.attempts[0].passed)} of ${pdfRedactor.documents}`,
      },
    ],
    cta: 'Read the runs',
    writing: ['writing-a-terminal-bench-task-frontier-agents-could-not-pass'],
    repo: 'https://github.com/Amsozzer1/tb3-pdf-redactor',
    stack: ['Python', 'PDF tooling', 'Docker', 'Harbor'],
    programmingLanguage: ['Python'],
    runtimePlatform: ['Docker'],
  },
  {
    slug: 'plusweb',
    path: '/projects/plusweb',
    number: '02',
    name: 'PlusWeb',
    kind: 'a web framework',
    tagline: 'An Express-style HTTP framework in C++17, published in Microsoft\u2019s vcpkg.',
    summary:
      'An Express-style HTTP framework in C++17, in Microsoft’s vcpkg. I first wrote the whole path myself, a blocking accept loop and a parser that split strings, then moved the loop onto libuv and the parsing onto llhttp, the two pieces Node runs on. The trie router, the middleware chain and the request and response layer are mine. 4.8× Express at 5 routes, and throughput stays flat up to 10,000.',
    specs: [
      { label: 'dependencies', value: 'libuv, llhttp, nlohmann/json' },
      { label: 'tested', value: 'GoogleTest, ASan + UBSan in CI' },
      { label: 'install', value: 'vcpkg install amsozzer1-plusweb' },
      { label: 'license', value: 'MIT' },
    ],
    cta: 'Open the playground',
    registry: {
      name: 'vcpkg',
      install: 'vcpkg install amsozzer1-plusweb',
      url: 'https://github.com/microsoft/vcpkg/tree/master/ports/amsozzer1-plusweb',
    },
    writing: ['i-could-not-understand-express-so-i-wrote-my-own'],
    repo: 'https://github.com/Amsozzer1/PlusWeb',
    stack: ['C++17', 'libuv', 'llhttp', 'CMake'],
    programmingLanguage: ['C++17'],
    license: 'MIT',
    runtimePlatform: ['Linux', 'macOS'],
  },
  {
    slug: 'ams-x',
    path: '/projects/ams-x',
    number: '03',
    name: 'AMS-X',
    kind: 'a 3D printer protocol',
    tagline:
      'Filament swaps past Bambu\u2019s own AMS, driven over the printer\u2019s undocumented local MQTT.',
    summary:
      'Started for the print shop I ran. Any filament change past Bambu’s own AMS needs a person at the printer. AMS-X plans each swap from the sliced 3MF and drives the printer over its local MQTT from a FastAPI server and a Next.js dashboard. A person still feeds the spool until the motor modules are mounted.',
    specs: [
      { label: 'plan source', value: 'the sliced .3mf, parsed server-side' },
      { label: 'transport', value: 'MQTT over TLS, FTPS on LAN' },
      { label: 'spool module', value: 'human now, motors on the bench' },
    ],
    cta: 'How it works',
    writing: ['a-filament-move-is-two-legs', 'driving-a-bambu-lab-printer-over-mqtt'],
    repo: 'https://github.com/Amsozzer1/AMS',
    stack: ['Python', 'FastAPI', 'MQTT', 'ESP32', '3MF'],
    programmingLanguage: ['Python'],
    license: 'MIT',
    runtimePlatform: ['Python', 'ESP32'],
  },
  {
    slug: 'mnist',
    unlisted: true,
    path: '/projects/mnist',
    number: '04',
    name: 'MNIST',
    kind: 'a convnet in a canvas',
    tagline: 'A convnet in plain Python, still in progress.',
    summary:
      'Two convolution and pooling stages, then a dense head that outputs ten probabilities. No deep learning framework: every convolution, ReLU, softmax and gradient is written by hand.',
    specs: [
      {
        label: 'dataset',
        value: `MNIST, ${count(mnist.dataset.train)} / ${count(mnist.dataset.test)}`,
      },
      {
        label: 'shape',
        value: `conv ${mnist.filters[0]} → pool → conv ${mnist.filters[1]} → pool → dense`,
      },
      { label: 'serving', value: 'static hosting, inference client-side' },
      { label: 'in the browser', value: 'no ML runtime, the forward pass is hand-written' },
    ],
    cta: 'Draw a digit',
    repo: 'https://github.com/Amsozzer1/MNIST',
    stack: ['Python'],
    programmingLanguage: ['Python'],
    license: 'MIT',
    runtimePlatform: ['Python', 'Web browser'],
  },
  {
    slug: 'emberlink',
    path: '/projects/emberlink',
    number: '05',
    name: 'Emberlink',
    kind: 'a link for bad radio',
    tagline:
      'Video from a robot that stays current when the radio goes bad. Claude Code built it in a day from my spec, with its own tests.',
    summary:
      'When the link degrades it sends less instead of falling behind, so the operator never gets a frozen frame that looks live. A frame is four independently decodable strips, the pacer always sends from the newest frame, alerts and telemetry go ahead of pixels, and each strip shows its own age. Claude Code built it in a day from my spec, with its own tests.',
    specs: [
      { label: 'sender', value: `C++20 on Linux, ${emberlink.strip.perFrame} strips a frame` },
      {
        label: 'rate ladder',
        value: `${emberlink.ladder[0]} to ${emberlink.ladder[emberlink.ladder.length - 1]} strips a second`,
      },
      { label: 'steps down on', value: 'queueing delay, never on loss' },
      { label: 'measured with', value: 'netem, two namespaces, one clock' },
    ],
    cta: 'See what it costs',
    repo: 'https://github.com/Amsozzer1/emberlink',
    stack: ['C++20', 'UDP', 'Linux', 'netem', 'Node'],
    programmingLanguage: ['C++20', 'Python', 'TypeScript'],
    license: 'MIT',
    runtimePlatform: ['Linux'],
  },
  {
    slug: 'holdfast',
    path: '/projects/holdfast',
    number: '06',
    name: 'Holdfast',
    kind: 'a tracker for broken video',
    tagline:
      'A tracker for drone video that keeps each object\u2019s ID when frames drop or freeze. Claude Code built it in a day from my spec, with its own tests and evaluation.',
    summary:
      'A multi-object tracker for drone video that holds each identity through frame blackouts, frozen feeds, detection dropout and a camera that is itself moving. Headless and CPU-only. Design decisions were tuned on three sequences and scored once on four held-out ones. One was reversed after it measured worse. Claude Code built it in a day from my spec, with its own tests and evaluation, and the scores come from those runs.',
    specs: [
      {
        label: 'scored with',
        value: `TrackEval on VisDrone, ${holdfast.dev} dev / ${holdfast.heldOut} held out`,
      },
      { label: 'the tracker itself', value: `${holdfast.trackerMs} ms a frame` },
      { label: 'end to end', value: `${holdfast.fps.oneCore} fps on one core, with the detector` },
      {
        label: 'ships as',
        value: `a ${holdfast.container.mb} MB container, ${holdfast.container.arches.join(' or ')}`,
      },
    ],
    cta: 'Break the video yourself',
    repo: 'https://github.com/Amsozzer1/holdfast',
    demo: 'https://amsozzer1.github.io/holdfast/',
    stack: ['C++20', 'Eigen', 'ONNX Runtime', 'WebAssembly', 'CMake'],
    programmingLanguage: ['C++20'],
    license: 'MIT',
    runtimePlatform: ['Linux', 'macOS', 'Web browser'],
  },
  {
    slug: 'seamline',
    path: '/projects/seamline',
    number: '07',
    name: 'Seamline',
    kind: 'a weld plan you can review',
    tagline:
      'Weld plans you can review in 3D before a simulated cell runs them. Claude Code built it in a day from my spec, with its own tests.',
    summary:
      'A stiffened steel panel goes in and a reviewable weld plan comes out: seams found, put in a build order, checked in 3D, released, then run by a simulated cell that faults and recovers. The browser and the server share one compiled Rust check for a valid plan. Claude Code built it in a day from my spec, with its own tests.',
    specs: [
      {
        label: 'shared core',
        value: `one Rust crate, WASM for ${seamline.wasmTargets.join(' and ')}`,
      },
      { label: 'state', value: 'draft to released, enforced in SQL' },
      { label: 'a run is', value: 'an event log, replayed over SSE' },
      { label: 'sequencing', value: 'explainable rules, no optimizer' },
    ],
    cta: 'Open the demo',
    repo: 'https://github.com/Amsozzer1/seamline',
    demo: 'https://seamline.onrender.com',
    stack: ['Rust', 'WebAssembly', 'TypeScript', 'React Three Fiber', 'Postgres'],
    programmingLanguage: ['Rust', 'TypeScript'],
    license: 'MIT',
    runtimePlatform: ['Web browser', 'Node.js'],
  },
];

// What the home page lists. The rest keep their pages.
export const listedProjects = projects.filter(project => !project.unlisted);
