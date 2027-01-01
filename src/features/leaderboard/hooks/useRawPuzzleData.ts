import { useEffect, useState } from 'react';
import type { Puzzle } from '../types';

let history: Promise<Puzzle[]> | undefined;

// The archive never changes. Share a single request across profiles, retrying
// only when the previous request failed.
function loadPuzzleHistory() {
  history ??= fetch('/data/data.json').then(response => {
    if (!response.ok) throw new Error(`Failed to load puzzle history: ${response.status}`);
    return response.json() as Promise<Puzzle[]>;
  }).catch(error => {
    history = undefined;
    throw error;
  });
  return history;
}

export function useRawPuzzleData() {
  const [puzzles, setPuzzles] = useState<Puzzle[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    let active = true;
    loadPuzzleHistory().then(
      data => { if (active) setPuzzles(data); },
      reason => { if (active) setError(reason); },
    );
    return () => { active = false; };
  }, []);
  return { puzzles, error, loading: !puzzles && !error };
}
