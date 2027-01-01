import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MonthlyParticipationChart, SolversGrowthBody } from '../Charts';

jest.mock('recharts', () => ({
  ...jest.requireActual('recharts'),
  ResponsiveContainer: () => null,
}));

test('shows the final recorded month regardless of the visitor’s clock', () => {
  render(<MonthlyParticipationChart data={[
    { month: 'Nov 2026', returningSolvers: 700, newSolvers: 2078 },
    { month: 'Dec 2026', returningSolvers: 311, newSolvers: 592 },
  ]} />);
  expect(screen.getByText('311')).toBeVisible();
  expect(screen.getByText('592')).toBeVisible();
  expect(screen.queryByText('2078')).not.toBeInTheDocument();
});

test('empty summaries explain unavailable history', () => {
  render(<><MonthlyParticipationChart data={[]} /><SolversGrowthBody data={[]} /></>);
  expect(screen.getByText('Solver history is unavailable.')).toBeVisible();
  expect(screen.getByText('New and returning solver history is unavailable.')).toBeVisible();
});
