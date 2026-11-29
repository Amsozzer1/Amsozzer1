const H2 = /<h2\b[^>]*>[\s\S]*?<\/h2>/g;
const ID = /\bid="([^"]+)"/;

// A post's Markdown renders flat. This cuts it into the sections every other page is built from:
// each h2 opens a section with the heading in the label column and what follows it in the body
// column, and the text before the first h2 sits in the body column on its own. The CSS is then the
// site's one section rule, not a copy of it. Headings inside a footnotes block are left alone.
export const sectionize = (html: string): string => {
  const footnotes = html.indexOf('data-footnotes');
  const headings = [...html.matchAll(H2)].filter(
    ({ index }) => footnotes === -1 || index < footnotes,
  );
  if (headings.length === 0) return `<div class="post-intro prose">${html}</div>`;

  const [first] = headings;
  const parts = [`<div class="post-intro prose">${html.slice(0, first.index)}</div>`];
  headings.forEach((heading, n) => {
    const start = heading.index + heading[0].length;
    const end = headings[n + 1]?.index ?? html.length;
    const id = ID.exec(heading[0])?.[1];
    parts.push(
      `<section class="sheet-section"${id ? ` aria-labelledby="${id}"` : ''}><div class="section-row"><div class="section-head">${heading[0]}</div><div class="section-body wide prose">${html.slice(start, end)}</div></div></section>`,
    );
  });
  return parts.join('');
};
