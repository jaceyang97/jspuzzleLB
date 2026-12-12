import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CommunityCard } from '../Insights';
import populationGrid from '../populationGrid';

const current = { onePuzzle: 14911, twoToNine: 4385, tenPlus: 299 };

function expectFullGrid(container: HTMLElement, columns: number, rows: number) {
  const cells = Array.from(container.querySelectorAll('svg rect'));
  expect(cells).toHaveLength(columns * rows);
  const positions = cells.map(cell => [Number(cell.getAttribute('x')), Number(cell.getAttribute('y'))]);
  const xs = Array.from({ length: columns }, (_, i) => i * 10);
  const ys = Array.from({ length: rows }, (_, i) => i * 10);
  expect(positions).toEqual(ys.flatMap(y => xs.map(x => [x, y])));
  expect(container.querySelector('svg')).toHaveAttribute('viewBox', `0 0 ${xs.at(-1)! + 8} ${ys.at(-1)! + 8}`);
  expect(container.querySelectorAll('rect[data-group="tenPlus"]')).toHaveLength(1);
  expect(cells.at(-1)).toHaveAttribute('data-group', 'tenPlus');
}

test('refits the full rectangle when the solver distribution changes', () => {
  const { container, rerender } = render(<CommunityCard data={{ solverDistribution: { onePuzzle: 9780, twoToNine: 3181, tenPlus: 221 } }} />);
  expectFullGrid(container, 12, 5);
  rerender(<CommunityCard data={{ solverDistribution: current }} />);
  expectFullGrid(container, 13, 5);
  expect(container.querySelectorAll('rect[data-group="onePuzzle"]')).toHaveLength(49);
  expect(container.querySelectorAll('rect[data-group="twoToNine"]')).toHaveLength(15);
  rerender(<CommunityCard data={{ solverDistribution: { onePuzzle: 26240, twoToNine: 4208, tenPlus: 296 } }} />);
  expectFullGrid(container, 15, 7);
  rerender(<CommunityCard data={{ solverDistribution: { ...current, tenPlus: 500 } }} />);
  expectFullGrid(container, 10, 4);
});

test('fits the chart area while keeping the scale close to one Masters group per square', () => {
  expect(populationGrid(current, 2)).toMatchObject({ columns: 11, rows: 6 });
  expect(populationGrid(current, 2.56)).toMatchObject({ columns: 13, rows: 5 });
  const doubled = { onePuzzle: 29822, twoToNine: 8770, tenPlus: 598 };
  expect(populationGrid(doubled)).toEqual(populationGrid(current));
});

test('keeps small groups visible and bounds the number of squares for extreme ratios', () => {
  for (const data of [
    { onePuzzle: 1000000, twoToNine: 1, tenPlus: 1 },
    { onePuzzle: 1, twoToNine: 1000000, tenPlus: 1 },
    { onePuzzle: 1, twoToNine: 1, tenPlus: 1000000 },
  ]) {
    const { columns, rows, counts } = populationGrid(data);
    expect(columns * rows).toBeLessThanOrEqual(320);
    expect(counts.onePuzzle).toBeGreaterThan(0);
    expect(counts.twoToNine).toBeGreaterThan(0);
    expect(counts.tenPlus).toBe(1);
    expect(counts.onePuzzle + counts.twoToNine + counts.tenPlus).toBe(columns * rows);
  }
});

test('keeps exact solver counts in the legend and square titles', () => {
  const { container } = render(<CommunityCard data={{ solverDistribution: current }} />);
  for (const count of ['14,911', '4,385', '299']) expect(screen.getByText(count)).toBeInTheDocument();
  expect(container.querySelector('rect[data-group="tenPlus"] title')).toHaveTextContent('Masters: 299 solvers');
});

test('does not invent squares for missing categories', () => {
  const { container, rerender } = render(<CommunityCard data={{ solverDistribution: { onePuzzle: 100, twoToNine: 10, tenPlus: 0 } }} />);
  expect(container.querySelectorAll('rect[data-group="onePuzzle"]')).toHaveLength(9);
  expect(container.querySelectorAll('rect[data-group="twoToNine"]')).toHaveLength(1);
  expect(container.querySelectorAll('rect[data-group="tenPlus"]')).toHaveLength(0);

  rerender(<CommunityCard data={{ solverDistribution: { onePuzzle: 0, twoToNine: 0, tenPlus: 7 } }} />);
  expect(container.querySelectorAll('rect')).toHaveLength(1);
  expect(container.querySelector('rect')).toHaveAttribute('data-group', 'tenPlus');

  rerender(<CommunityCard data={{ solverDistribution: { onePuzzle: 0, twoToNine: 0, tenPlus: 0 } }} />);
  expect(container.querySelector('svg')).not.toBeInTheDocument();
  expect(screen.getByText('Solver distribution is unavailable.')).toBeInTheDocument();
});
