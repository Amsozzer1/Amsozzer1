import { facts } from '@src/data/facts';

const { brokenPolicies, policiesChecked } = facts.experience.fyclabs;

// One square per policy. The figure's CSS grid has the same number of columns, so the callout
// can start under the square it points at.
export const columns = 30;
export const rows = Math.round(policiesChecked / columns);

// Where the broken ones fall is drawn, not recorded: the jobs logged policies, not positions on a
// sheet. Row and column count from 1. The last one is the square the leader touches,
// in the bottom row and the fourth column.
const placed: [number, number][] = [
  [1, 19],
  [2, 6],
  [3, 26],
  [4, 12],
  [5, 22],
  [6, 3],
  [7, 16],
  [8, 28],
  [9, 9],
  [10, 4],
];

export const dropped = placed.slice(-brokenPolicies);
