import {
  BENCH_ITERATIONS,
  type Method,
} from '@src/components/demos/PlusWebPlayground/_helpers/plusWebPlayground.consts';
import {
  routeCount,
  routesFrom,
  unparsedLines,
  unparsedNote,
} from '@src/components/demos/PlusWebPlayground/_helpers/plusWebPlayground.functions';
import {
  loadRouter,
  type Router,
  type TrieNode,
} from '@src/components/demos/PlusWebPlayground/_helpers/plusWebPlayground.resolvers';

const SETTLE = 300;

export default class PlusWebPlayground extends HTMLElement {
  #router?: Router;
  #loading?: Promise<void>;
  #compileTimer?: ReturnType<typeof setTimeout>;
  #timeTimer?: ReturnType<typeof setTimeout>;
  // The sample runs by itself when the router arrives; only a result someone asked for is read out.
  #asked = false;

  #part<T extends HTMLElement>(name: string) {
    const element = this.querySelector<T>(`[data-pw="${name}"]`);
    if (!element) throw new Error(`PlusWebPlayground is missing [data-pw="${name}"]`);
    return element;
  }

  connectedCallback() {
    this.#part('match').textContent = 'loading the router';

    // Wired before the router loads, so Match and Enter never fall through to a page reload.
    this.#part<HTMLFormElement>('form').addEventListener('submit', event => {
      event.preventDefault();
      this.#ask();
    });
    this.#part<HTMLInputElement>('path').addEventListener('input', () => this.#ask());
    this.#part<HTMLSelectElement>('method').addEventListener('change', () => this.#ask());
    this.#part<HTMLTextAreaElement>('source').addEventListener('input', () => {
      clearTimeout(this.#compileTimer);
      this.#compileTimer = setTimeout(() => this.#compile(), SETTLE);
    });
    for (const button of this.querySelectorAll<HTMLButtonElement>('[data-path]')) {
      button.addEventListener('click', () => {
        this.#part<HTMLSelectElement>('method').value = button.dataset.method ?? 'GET';
        this.#part<HTMLInputElement>('path').value = button.dataset.path ?? '/';
        this.#ask();
      });
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void this.#start();
    });
    observer.observe(this);
  }

  #ask() {
    this.#asked = true;
    if (this.#router) this.#match();
    else void this.#start();
  }

  #start() {
    this.#loading ??= this.#load();
    return this.#loading;
  }

  async #load() {
    try {
      this.#router = await loadRouter(this.dataset.module ?? '');
    } catch {
      this.#part('match').textContent = 'not loaded';
      this.#part('note').textContent = 'The router could not load, so nothing here is live.';
      return;
    }

    this.dataset.state = 'ready';
    this.#part('note').textContent =
      `PlusWeb ${this.#router.version().commit}, compiled to WebAssembly and matching in this tab.`;
    this.#compile();
  }

  #compile() {
    if (!this.#router) return;
    this.#router.reset();

    const source = this.#part<HTMLTextAreaElement>('source').value;
    let registered = 0;
    let problem = '';
    for (const { method, pattern } of routesFrom(source)) {
      try {
        this.#router.registerRoute(method, pattern);
        registered += 1;
      } catch (error) {
        problem ||= `${method} ${pattern}: ${error instanceof Error ? error.message : 'rejected'}`;
      }
    }

    const count = this.#part('count');
    count.textContent = problem || routeCount(registered);
    count.dataset.problem = String(Boolean(problem));
    this.#part('draft').textContent = unparsedNote(unparsedLines(source));
    this.#part('trie').replaceChildren(this.#tree(this.#router.dumpTrie().root.children));
    this.#match();
  }

  #tree(nodes: TrieNode[]): HTMLUListElement {
    const list = document.createElement('ul');
    for (const node of nodes) {
      const item = document.createElement('li');
      const label = document.createElement('span');
      label.className = node.isParameter ? 'node param' : 'node';
      label.textContent = node.value;
      item.append(label);
      if (node.children.length) item.append(this.#tree(node.children));
      list.append(item);
    }
    return list;
  }

  #request(): [Method, string] {
    return [
      this.#part<HTMLSelectElement>('method').value as Method,
      this.#part<HTMLInputElement>('path').value.trim() || '/',
    ];
  }

  // Matching is cheap enough for every keystroke; timing is not, so it follows once typing stops.
  #match() {
    if (!this.#router) return;
    const [method, path] = this.#request();
    const { matched, params, pattern } = this.#router.dispatch(method, path);

    const bound = Object.entries(params)
      .map(([name, value]) => `${name}="${value}"`)
      .join(' ');

    this.#part('result').dataset.matched = String(matched);
    this.#part('match').textContent = matched
      ? `${pattern}${bound ? `  ${bound}` : ''}`
      : 'no route';
    this.#part('ns').textContent = '';

    clearTimeout(this.#timeTimer);
    this.#timeTimer = setTimeout(() => this.#time(), SETTLE);
  }

  // The live region gets one message per settled request, the match and its timing together.
  #time() {
    if (!this.#router) return;
    const [method, path] = this.#request();
    const ns = `${this.#router.benchDispatch(method, path, BENCH_ITERATIONS).toFixed(0)} ns`;
    this.#part('ns').textContent = ns;
    if (!this.#asked) return;
    this.#part('status').textContent =
      this.#part('result').dataset.matched === 'true'
        ? `Matched ${this.#part('match').textContent ?? ''}, ${ns}`
        : `No route for ${method} ${path}, ${ns}`;
  }
}

customElements.define('plusweb-playground', PlusWebPlayground);
