import { PARAM } from '@src/components/demos/AgentView/_helpers/agentView.consts';
import {
  isReader,
  tabAfterKey,
} from '@src/components/demos/AgentView/_helpers/agentView.functions';
import { fetchTwin, type Twin } from '@src/components/demos/AgentView/_helpers/agentView.resolvers';

export default class AgentView extends HTMLElement {
  #twin?: Promise<Twin>;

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
    this.#part('stage').append(panel);
    // The agent's text scrolls inside the panel, so the panel itself takes focus to be scrolled.
    this.#part('agent').tabIndex = 0;

    const human = this.#part('human');
    human.setAttribute('role', 'tabpanel');
    human.setAttribute('aria-labelledby', this.#part('tab-person').id);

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
    this.dataset.reader = reader;

    for (const tab of this.#tabs()) {
      const selected = tab.dataset.reader === reader;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }

    this.#part('agent').hidden = reader !== 'agent';
    if (reader === 'agent') void this.#show();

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

  async #show() {
    const body = this.#part('body');
    if (body.textContent) return;

    const loading = this.#part('loading');
    const failed = this.#part('failed');
    const status = this.#part('status');
    loading.hidden = false;
    failed.hidden = true;

    try {
      const twin = await this.#load();
      if (!twin.body.trim()) throw new Error('empty twin');
      this.#part('headers').textContent = twin.headers;
      body.textContent = twin.body;
      this.#part('response').hidden = false;
      status.textContent = twin.negotiated
        ? 'Showing what this page returns for Accept: text/markdown.'
        : 'Showing index.md, the Markdown copy of this page.';
    } catch {
      this.#twin = undefined;
      failed.hidden = false;
      status.textContent = 'The Markdown did not load.';
    } finally {
      loading.hidden = true;
    }
  }
}

customElements.define('agent-view', AgentView);
