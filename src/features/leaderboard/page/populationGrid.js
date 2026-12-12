// Keep individual squares legible even when there are very few Masters.
const maxCells = 320;
export const squareSize = 8;
const gap = 2;
export const step = squareSize + gap;
export const gridSpan = count => count * step - gap;

function gridDimensions(target, minimum, aspectRatio) {
  let best;
  let bestScore = Infinity;
  // Keep the grid between square and 3:1 so prime totals cannot force a long strip.
  for (let rows = 1; rows * rows <= maxCells; rows++) {
    for (let columns = rows; columns <= 3 * rows && columns * rows <= maxCells; columns++) {
      const cells = columns * rows;
      if (cells < minimum) continue;
      const ratio = gridSpan(columns) / gridSpan(rows);
      // Balance the relative cell count error against the fraction of unfilled chart area.
      const unused = 1 - Math.min(ratio / aspectRatio, aspectRatio / ratio);
      const score = Math.abs(cells - target) / target + unused;
      if (score < bestScore) {
        best = { columns, rows };
        bestScore = score;
      }
    }
  }
  return best;
}

export default function populationGrid({ onePuzzle, twoToNine, tenPlus }, aspectRatio = 2.5) {
  const otherSolvers = onePuzzle + twoToNine;
  const unit = tenPlus || twoToNine || onePuzzle;
  if (!unit) return { columns: 0, rows: 0, counts: { onePuzzle: 0, twoToNine: 0, tenPlus: 0 } };
  const minimum = [onePuzzle, twoToNine, tenPlus].filter(count => count > 0).length;
  const target = Math.min(maxCells, Math.max(minimum, (otherSolvers + tenPlus) / unit));
  const { columns, rows } = gridDimensions(target, minimum, aspectRatio);

  // Reserve the last square for Masters and round only one of the other shares.
  const masters = tenPlus > 0 ? 1 : 0;
  const remaining = columns * rows - masters;
  let oneTimers = onePuzzle ? remaining : 0;
  if (onePuzzle && twoToNine) {
    const share = Math.round(remaining * onePuzzle / otherSolvers);
    oneTimers = Math.max(1, Math.min(remaining - 1, share));
  }
  const counts = { onePuzzle: oneTimers, twoToNine: remaining - oneTimers, tenPlus: masters };
  return { columns, rows, counts };
}
