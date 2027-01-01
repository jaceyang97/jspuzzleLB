import { formatDate } from '../../../utils/leaderboardUtils';
import type { LeaderboardData, RisingStar } from '../types';

type Snapshot = Omit<LeaderboardData, 'longestStreaks' | 'risingStars'> & {
  longestStreaks: { solver: string; length: number; start: string; end: string }[];
  risingStars: (Omit<RisingStar, 'name'> & { solver: string })[];
};

export async function loadLeaderboardData(): Promise<LeaderboardData> {
  const response = await fetch('/data/stats.json');
  if (!response.ok) throw new Error(`Failed to load the leaderboard: ${response.status}`);
  const snapshot: Snapshot = await response.json();
  return {
    ...snapshot,
    topSolvers: snapshot.topSolvers.map(({ name, puzzlesSolved, firstAppearance, lastSolve }) => ({
      name, puzzlesSolved, firstAppearance: formatDate(firstAppearance), lastSolve: formatDate(lastSolve),
    })),
    longestStreaks: snapshot.longestStreaks.map(({ solver, length, start, end }) => ({
      name: solver, streakLength: length, startDate: start, endDate: end,
    })),
    risingStars: snapshot.risingStars.map(({ solver, firstAppearance, ...record }) => ({
      ...record, name: solver, firstAppearance: formatDate(firstAppearance),
    })),
  };
}
