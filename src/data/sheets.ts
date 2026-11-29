import { listedProjects } from '@src/data/projects';

// The fixed order of the drawing set. A page's place here is its sheet number in the title block.
// An unlisted project sits outside the set, so the numbers stay contiguous and "Next project",
// which walks the same list, never skips a sheet.
export const sheetOrder: readonly string[] = [
  '/',
  '/experience',
  ...listedProjects.map(({ path }) => path),
  '/writing',
  '/about',
  '/uses',
  '/colophon',
  '/accessibility',
  '/how-i-work',
];

const pad = (n: number) => String(n).padStart(2, '0');

export const pageSheet = (path: string): string | undefined => {
  const at = sheetOrder.indexOf(path);
  return at === -1 ? undefined : `${pad(at + 1)} / ${pad(sheetOrder.length)}`;
};

// Posts are their own series, numbered oldest first so a new post never renumbers the others.
export const postSheet = (position: number, total: number) => `W-${pad(position)} / ${pad(total)}`;

export interface Sheet {
  // No number: the page sits outside the set, like the 404.
  number?: string;
  title: string;
  // A post's own publication date. Other pages have no date of their own beyond the revision.
  date?: Date;
}
