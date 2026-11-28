import { facts } from '@src/data/facts';
import type { ProjectSlug } from '@src/data/projects';

const [few, , many] = facts.plusweb.throughput;

// The home list says each project in one paragraph. The project pages carry the detail.
export const blurbs: Partial<Record<ProjectSlug, string>> = {
  'ams-x':
    'Filament swaps on a Bambu printer. A FastAPI server and a Next.js dashboard drive it over its local MQTT, with each swap planned from the sliced 3MF. A person still feeds the spool until the motor modules work.',
  plusweb: `An Express-style HTTP framework in C++17, in Microsoft’s vcpkg. I wrote the loop and the parser myself first, then moved them onto libuv and llhttp and kept the router and middleware. ${few.ratio} the throughput of Express at ${few.routes} routes, and it stays flat out to ${many.routes.toLocaleString('en-US')} routes.`,
  'pdf-redactor':
    'A task written to Terminal-Bench 3’s spec: redact court filings so nothing under the box is recoverable and nothing else changes. Claude Code and Codex scored 0 on all six runs.',
};
