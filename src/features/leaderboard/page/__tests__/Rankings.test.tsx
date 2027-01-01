import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Tabs as RankingGroup } from '@ui-sdk/react/tabs';
import { SelectedRankedRows, SelectedRankingTabs } from '../Rankings';
import { useRankings } from '../shared';

const data = {
  topSolvers: [
    { name: 'Ada', puzzlesSolved: 12, lastSolve: 'Oct 2026' },
    { name: 'Morgan', puzzlesSolved: 4, lastSolve: 'Sep 2026' },
  ],
  risingStars: [
    { name: 'Lin', rank: 1, puzzlesSolved: 4, opportunities: 4, solveRate: 1 },
    { name: 'Morgan', rank: 2, puzzlesSolved: 3, opportunities: 4, solveRate: .75 },
    { name: 'Zoe', rank: 2, puzzlesSolved: 3, opportunities: 4, solveRate: .75 },
  ],
};

test('keeps tied Rising stars ranks after filtering and opens the selected profile', () => {
  const onSelect = jest.fn();
  function Results({ search }: { search: string }) {
    const { filtered } = useRankings(data, 'rising', search);
    return <SelectedRankedRows rows={filtered} data={data} scope="rising" onSelect={onSelect} start={1} total={filtered.length} />;
  }
  const { rerender } = render(<Results search="" />);
  expect(screen.getByRole('button', { name: 'Open profile for Morgan, rank 2, 75% solve rate' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Open profile for Zoe, rank 2, 75% solve rate' })).toBeVisible();
  expect(document.querySelectorAll('[data-wreath="silver"]')).toHaveLength(2);
  rerender(<Results search="  MORGAN " />);
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('listitem').querySelector('use')).toHaveAttribute('href', '/rank-wreaths.svg#silver');
  fireEvent.click(screen.getByRole('button', { name: 'Open profile for Morgan, rank 2, 75% solve rate' }));
  expect(onSelect).toHaveBeenCalledWith('Morgan');
  expect(screen.queryByText('Lin')).not.toBeInTheDocument();
});

test('uses laurels for the podium and fits the open garland to the published rank', () => {
  const rows = [1, 2, 3, 4, 10, 100, 1000, 20143].map(rank => ({
    name: `Solver ${rank}`, rank, score: 1, unit: 'puzzles',
  }));
  render(<SelectedRankedRows data={data} scope="top" rows={rows} onSelect={jest.fn()} start={1} total={20143} />);
  const wreaths = screen.getAllByRole('listitem').map(row => {
    const art = row.querySelector('.flow-rank-wreath');
    expect(art).toHaveAttribute('aria-hidden', 'true');
    return art?.querySelector('use')?.getAttribute('href');
  });
  expect(wreaths).toEqual(['gold', 'silver', 'bronze', 'lei-1', 'lei-2', 'lei-3', 'lei-4', 'lei-5'].map(id => `/rank-wreaths.svg#${id}`));
  expect(screen.getByRole('button', { name: 'Open profile for Solver 4, rank 4, 1 puzzle' })).toBeVisible();
});

test('shows archived ranks and scores without old monthly changes', () => {
  const rows = [
    { name: 'Ada', rank: 1, score: 1, unit: 'puzzles', rankChange: null },
    { name: 'Morgan', rank: 2, score: 4, unit: 'puzzles', rankChange: -2 },
  ];
  render(<SelectedRankedRows rows={rows} data={data} scope="top" onSelect={jest.fn()} start={1} total={2} />);
  expect(screen.getByRole('button', { name: 'Open profile for Ada, rank 1, 1 puzzle' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Open profile for Morgan, rank 2, 4 puzzles' })).not.toHaveTextContent('−2');
  expect(screen.getByRole('button', { name: /Open profile for Morgan/ })).toHaveAccessibleDescription('Last seen Sep 2026');
});

test('arrow, Home, and End keys change the selected ranking and move focus', () => {
  const previousScroll = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = jest.fn();
  function Tabs() {
    const [scope, setScope] = useState('top');
    return <RankingGroup value={scope} onValueChange={(value) => value && setScope(value)}><SelectedRankingTabs /></RankingGroup>;
  }
  try {
    render(<Tabs />);
    const top = screen.getByRole('tab', { name: 'Top solvers' });
    const streaks = screen.getByRole('tab', { name: 'Longest streaks' });
    const rising = screen.getByRole('tab', { name: 'Rising stars' });
    top.focus();
    fireEvent.keyDown(top, { key: 'ArrowRight' });
    expect(streaks).toHaveFocus();
    expect(streaks).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(streaks, { key: 'End' });
    expect(rising).toHaveFocus();
    expect(rising).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(rising, { key: 'Home' });
    expect(top).toHaveFocus();
    expect(top).toHaveAttribute('aria-selected', 'true');
  } finally {
    HTMLElement.prototype.scrollIntoView = previousScroll;
  }
});
