import { useEffect, useState } from 'react';
import { loadLeaderboardData } from '../services/leaderboardService';
import type { LeaderboardData } from '../types';

export function useLeaderboardData() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    let active = true;
    loadLeaderboardData().then(
      snapshot => { if (active) setData(snapshot); },
      reason => { if (active) setError(reason); },
    );
    return () => { active = false; };
  }, []);
  return { data, error, loading: !data && !error };
}
