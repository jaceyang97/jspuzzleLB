import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import CurrentPuzzleNotice from '../CurrentPuzzleNotice';

jest.mock('../../../../utils/analytics', () => ({ trackEvent: jest.fn() }));

const data = {
  generatedAt: '2026-12-12T05:00:00Z',
  currentPuzzleProgress: {
    puzzleName: 'Shadowboxing',
    solverCount: 1,
    timeline: [{ solver: 'Ada Lovelace', timestamp: '2026-12-11T23:59:00Z' }],
  },
  monthlyParticipation: [{ month: 'November 2026', solvers: 12 }],
};

test('keeps the puzzle link and shows today’s status when the latest crawl has no additions', () => {
  render(<CurrentPuzzleNotice data={data} />);

  const banner = screen.getByRole('region', { name: 'Current puzzle activity' });
  expect(within(banner).getByRole('link', { name: 'Open current puzzle: Shadowboxing' })).toHaveAttribute('href', 'https://www.janestreet.com/puzzles/current-puzzle/');
  expect(within(banner).getByText('No new solvers today')).toBeVisible();
  expect(within(banner).queryByText('Ada Lovelace')).not.toBeInTheDocument();
});

test('keeps today’s solver list when the latest crawl has an addition', () => {
  render(<CurrentPuzzleNotice data={{ ...data, generatedAt: '2026-12-11T23:59:59Z' }} />);

  expect(screen.getByRole('button', { name: 'Open profile for Ada Lovelace' })).toBeVisible();
  expect(screen.queryByText('No new solvers today')).not.toBeInTheDocument();
});

test('uses the monthly summary if the current puzzle report is unavailable', () => {
  render(<CurrentPuzzleNotice data={{ ...data, currentPuzzleProgress: undefined }} />);

  expect(screen.getByText('November 2026 · 12 solvers')).toBeVisible();
  expect(screen.queryByText('No new solvers today')).not.toBeInTheDocument();
});
