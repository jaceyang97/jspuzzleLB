import type { Puzzle } from '../features/leaderboard/types';

export const MONTH_CODES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const FULL_TO_SHORT = new Map(
  ['January', 'February', 'March', 'April', 'May', 'June',
   'July', 'August', 'September', 'October', 'November', 'December']
    .map((full, i) => [full, MONTH_CODES[i]])
);

/**
 * Per-puzzle placement for a solver. `rank` is the 1-based position in the
 * source JSON `solvers[]` array, which Jane Street publishes in submission
 * order. `percentile` is 100 × (1 − (rank − 1) / (total − 1)), ranging
 * from 0 (last) to 100 (first). It is `null` when total < 2, since there is
 * no comparison with another solver.
 */
export interface SolverPlacement {
  puzzle: Puzzle;
  rank: number;
  total: number;
  percentile: number | null;
}

/**
 * Find the solver's 1-based position in the published list, or `null`
 * if absent. Use the source JSON order, which represents submission
 * order.
 */
export const findSolverPlacement = (
  solverName: string,
  puzzle: Puzzle,
): SolverPlacement | null => {
  const solvers = puzzle.solvers;
  if (!solvers || solvers.length === 0) return null;
  const idx = solvers.indexOf(solverName);
  if (idx < 0) return null;
  const total = solvers.length;
  const rank = idx + 1;
  const percentile = total > 1 ? 100 * (1 - (rank - 1) / (total - 1)) : null;
  return { puzzle, rank, total, percentile };
};

/**
 * Mean of percentile ranks across the solver's puzzles. Puzzles with
 * total < 2 are excluded (no defined percentile). Returns `null` if no
 * puzzle in the input qualifies.
 *
 * A mean of 100 means first in every qualifying list; 0 means last
 * in every qualifying list.
 */
export const computeAveragePercentile = (
  placements: SolverPlacement[],
): { value: number; sampleSize: number } | null => {
  const usable = placements.filter((p) => p.percentile !== null);
  if (usable.length === 0) return null;
  const sum = usable.reduce((acc, p) => acc + (p.percentile as number), 0);
  return { value: sum / usable.length, sampleSize: usable.length };
};

/** Convert "January 2025" → "Jan 2025". Already-short dates pass through. */
export const formatDate = (dateText: string): string => {
  if (!dateText) return 'N/A';
  if (/^[A-Za-z]{3} \d{4}$/.test(dateText)) return dateText;
  const parts = dateText.split(' ');
  if (parts.length === 2) {
    const short = FULL_TO_SHORT.get(parts[0]);
    if (short) return `${short} ${parts[1]}`;
  }
  return dateText;
};
