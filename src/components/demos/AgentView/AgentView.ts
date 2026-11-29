import { PARAM } from '@src/components/demos/AgentView/_helpers/agentView.consts';
import {
  inlineParts,
  isReader,
  splitTwin,
  tabAfterKey,
  twinLines,
} from '@src/components/demos/AgentView/_helpers/agentView.functions';
import { fetchTwin, type Twin } from '@src/components/demos/AgentView/_helpers/agentView.resolvers';

const PERSON_STATUS = 'Showing the page as a person reads it.';

export default class AgentView extends HTMLElement {
  #twin?: Promise<Twin>;
  #shown?: string;

  #part<T extends Element = HTMLElement>(name: string) {
    const element = this.querySelector<T>(`[data-av="${name}"]`);
    if (!element) throw new Error(`AgentView is missing [data-av="${name}"]`);
    return element;
  }

  #tabs() {
    return [...this.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  }

  connectedCallback() {
    const control = this.#part<HTMLTemplateElement>('switch-template').content.cloneNode(true);
    const panel = this.#part<HTMLTemplateElement>('agent-template').content.cloneNode(true);
    this.#part('fallback').replaceWith(control);
    this.#part('agent-stage').append(panel);

    // Both panels take focus, as the ARIA tabs pattern asks when a panel may hold no control.
    const human = this.#part('human');
    human.setAttribute('role', 'tabpanel');
    human.setAttribute('aria-labelledby', this.#part('tab-person').id);
    human.tabIndex = 0;
    this.#part('agent').tabIndex = 0;

    for (const tab of this.#tabs()) {
      tab.addEventListener('click', () => this.#select(tab.dataset.reader));
      tab.addEventListener('keydown', event => this.#keydown(event, tab));
    }

    // Start the request as soon as someone looks like they will ask for it.
    const agent = this.#part('tab-agent');
    const warm = () => void this.#load().catch(() => undefined);
    agent.addEventListener('pointerenter', warm, { once: true });
    agent.addEventListener('focus', warm, { once: true });

    this.dataset.reader = 'person';
    if (new URL(location.href).searchParams.get(PARAM) === 'agent') this.#select('agent');
  }

  #keydown(event: KeyboardEvent, tab: HTMLButtonElement) {
    const tabs = this.#tabs();
    const next = tabAfterKey(event.key, tabs.indexOf(tab), tabs.length);
    if (next === undefined) return;
    event.preventDefault();
    this.#select(tabs[next].dataset.reader);
    tabs[next].focus();
  }

  #select(reader: string | undefined) {
    if (!isReader(reader) || reader === this.dataset.reader) return;
    // The page above the switch collapses or comes back, so the switch is held where it was
    // pressed instead of jumping away from the pointer.
    const tablist = this.#part('tab-person').parentElement;
    const before = tablist?.getBoundingClientRect().top;
    this.dataset.reader = reader;

    for (const tab of this.#tabs()) {
      const selected = tab.dataset.reader === reader;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }

    this.#part('human').hidden = reader === 'agent';
    this.#part('agent').hidden = reader !== 'agent';
    if (reader === 'agent') void this.#show();
    else this.#part('status').textContent = PERSON_STATUS;

    const after = tablist?.getBoundingClientRect().top;
    if (before !== undefined && after !== undefined) {
      scrollBy({ top: after - before, behavior: 'instant' });
    }

    // The address says which reader is showing, so a link to the agent's view opens on it.
    const url = new URL(location.href);
    if (reader === 'agent') url.searchParams.set(PARAM, reader);
    else url.searchParams.delete(PARAM);
    history.replaceState(history.state, '', url);
  }

  #load() {
    this.#twin ??= fetchTwin(this.dataset.page ?? '/', this.dataset.twin ?? '/index.md');
    return this.#twin;
  }

  #render(twin: Twin) {
    const { frontmatter, fields, body } = splitTwin(twin.body);
    if (!body) throw new Error('empty twin');

    this.#part('headers').textContent = twin.headers;

    const folded = this.#part('frontmatter');
    folded.hidden = !frontmatter;
    if (frontmatter) {
      this.#part('frontmatter-fields').textContent = `(${fields.join(', ')})`;
      this.#part('frontmatter-text').textContent = frontmatter;
    }

    const span = (className: string, textContent: string) =>
      Object.assign(document.createElement('span'), { className, textContent });
    // Links stay in their Markdown spelling, so the view is still what an agent reads, but the
    // label is a real link a person can follow. Every piece goes in as text, never as markup.
    const inline = (text: string) =>
      inlineParts(text, location.origin).flatMap((part): (string | Node)[] => {
        if (part.kind === 'text') return [part.text];
        const link = Object.assign(document.createElement('a'), {
          href: part.href,
          textContent: part.label,
        });
        return [span('syntax', '['), link, span('syntax', `](${part.target})`)];
      });
    const lines = twinLines(body).map(({ hang, text, heading, code }) => {
      const line = span(heading ? 'line heading' : 'line', '');
      if (hang) line.append(span('hang', hang));
      const content = span('text', '');
      if (code) content.textContent = text;
      else content.append(...inline(text));
      line.append(content);
      return line;
    });
    this.#part('body').replaceChildren(...lines);
    this.#part('response').hidden = false;
  }

  async #show() {
    const status = this.#part('status');
    if (this.#shown) {
      status.textContent = this.#shown;
      return;
    }

    const loading = this.#part('loading');
    const failed = this.#part('failed');
    loading.hidden = false;
    failed.hidden = true;

    try {
      const twin = await this.#load();
      this.#render(twin);
      this.#shown = twin.negotiated
        ? 'Showing what this page returns for Accept: text/markdown.'
        : `Showing ${this.dataset.twin ?? 'the Markdown copy'}, the Markdown copy of this page.`;
      // A switch back while the request was out has already said what is showing.
      if (this.dataset.reader === 'agent') status.textContent = this.#shown;
    } catch {
      this.#twin = undefined;
      failed.hidden = false;
      if (this.dataset.reader === 'agent') status.textContent = 'The Markdown did not load.';
    } finally {
      loading.hidden = true;
    }
  }
}

customElements.define('agent-view', AgentView);
