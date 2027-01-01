import { loadLeaderboardData } from '../leaderboardService';
import { readFileSync } from 'node:fs';

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test('loads all three archived rankings and chart summaries without fetching individual solve histories', async () => {
  const snapshot = JSON.parse(readFileSync('public/data/stats.json', 'utf8'));
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => snapshot });
  const data = await loadLeaderboardData();
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch).toHaveBeenCalledWith('/data/stats.json');
  expect(data.topSolvers).toHaveLength(data.uniqueSolvers);
  expect(data.topSolvers[0]).toMatchObject({ name: 'Calvin Pozderac', puzzlesSolved: 89, lastSolve: 'Dec 2026' });
  expect(data.longestStreaks[0]).toMatchObject({ name: 'Calvin Pozderac', streakLength: 73 });
  expect(data.risingStarsAsOf).toBe('Dec 2026');
  expect(data.risingStars.slice(0, 4).map(row => row.rank)).toEqual([1, 2, 3, 3]);
  expect(data.mostSolvedPuzzles).toHaveLength(data.totalPuzzles);
  expect(data.monthlyBreakdown).toHaveLength(12);
  expect(data.monthlyBreakdown.at(-1)).toEqual({ month: 'Dec 2026', newSolvers: 592, returningSolvers: 311 });
});

test('reports an unavailable snapshot without calculating a different ranking', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 });
  await expect(loadLeaderboardData()).rejects.toThrow('503');
  expect(global.fetch).toHaveBeenCalledTimes(1);
});
