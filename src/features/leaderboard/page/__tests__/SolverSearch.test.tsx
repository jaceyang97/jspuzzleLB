import React, { useState } from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createAgent } from '@ui-sdk/react/agent';
import SolverSearch from '../SolverSearch';
import { useRankings } from '../shared';
import { saveSolver } from '../../hooks/useSavedSolver';

const solvers = [
  'María Élodie', 'Élodie Rose', 'Elodie A', 'Elodie B', 'Elodie C', 'Elodie D',
  'E\u0301lodie', 'Elodie',
].map((name, index) => ({ name, puzzlesSolved: 20 - index }));

test('saved profile suggestions show the final rank without monthly movement', async () => {
  saveSolver('Ada');
  try {
    render(<SolverSearch solvers={[{ name: 'Ada', rankChange: 2 }]} value="" onChange={jest.fn()} onSelect={jest.fn()} />);
    act(() => screen.getByRole('combobox').focus());
    expect((await screen.findByRole('option')).textContent).toBe('AdaOverall #1');
  } finally {
    act(() => { saveSolver(null); });
  }
});

test('normalizes search without losing original names or published ranks in the selected ranking', () => {
  const data = {
    topSolvers: solvers,
    risingStars: [
      { name: 'Ada', rank: 1, solveRate: 1 },
      { name: 'Élodie', rank: 3, solveRate: 0.75 },
      { name: 'E\u0301lodie', rank: 3, solveRate: 0.75 },
    ],
  };
  for (const query of ['  ELODIE ', 'Élodie', 'E\u0301lodie']) {
    const { result } = renderHook(() => useRankings(data, 'rising', query));
    expect(result.current.filtered.map(({ name, rank }: { name: string; rank: number }) => [name, rank])).toEqual([
      ['Élodie', 3], ['E\u0301lodie', 3],
    ]);
  }
});

test('an agent query shares the ranked suggestions and keyboard opens the original name', async () => {
  const onSelect = jest.fn();
  function Search() {
    const [query, setQuery] = useState('');
    return <SolverSearch solvers={solvers} value={query} onChange={setQuery} onSelect={onSelect} />;
  }
  const agent = createAgent();
  render(<Search />);
  const field = screen.getByRole('combobox', { name: 'Find a solver' });
  act(() => field.focus());
  await act(async () => {
    const result = await agent.act({ steps: [{ ref: 'Find a solver', action: 'setQuery', args: ['elodie'] }] });
    expect(result.ok).toBe(true);
  });
  const options = await screen.findAllByRole('option');
  expect(options.map(option => option.textContent)).toEqual([
    'E\u0301lodieOverall #7', 'ElodieOverall #8', 'Élodie RoseOverall #2', 'Elodie AOverall #3',
    'Elodie BOverall #4', 'Elodie COverall #5',
  ]);
  fireEvent.keyDown(field, { key: 'Escape' });
  expect(field).toHaveAttribute('aria-expanded', 'false');
  expect(field).toHaveValue('elodie');
  expect(onSelect).not.toHaveBeenCalled();

  fireEvent.change(field, { target: { value: 'ria elo' } });
  expect(await screen.findByRole('option')).toHaveTextContent(solvers[0].name);
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(onSelect).toHaveBeenCalledWith(solvers[0].name);
});
