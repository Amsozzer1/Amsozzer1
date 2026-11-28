import { MARKDOWN } from '@src/components/demos/AgentView/_helpers/agentView.consts';
import { headerLines } from '@src/components/demos/AgentView/_helpers/agentView.functions';

export interface Twin {
  body: string;
  headers: string;
  negotiated: boolean;
}

const read = async (response: Response, negotiated: boolean): Promise<Twin> => ({
  body: await response.text(),
  headers: headerLines(response.headers),
  negotiated,
});

// Ask for the page itself with the Accept header, the way an agent does. Only the Worker
// negotiates, so on a host without it (astro dev, a plain static server) the page comes back as
// HTML and the twin is read from its .md path instead.
export const fetchTwin = async (page: string, twin: string) => {
  const asked = await fetch(page, { headers: { Accept: MARKDOWN } });
  if (asked.ok && asked.headers.get('content-type')?.includes(MARKDOWN)) return read(asked, true);

  const direct = await fetch(twin);
  if (!direct.ok) throw new Error(`${twin} answered ${direct.status}`);
  return read(direct, false);
};
