import { useSyncExternalStore } from 'react';
import { createLocalStorage } from '@ui-sdk/core';
import { resolveSolverAlias } from '../../../utils/solverAliases';

const savedSolver = createLocalStorage('jspuzzle.my-profile');

export function useSavedSolver() {
  const name = useSyncExternalStore(savedSolver.subscribe, savedSolver.get, () => null);
  return resolveSolverAlias(name);
}

export function saveSolver(name: string | null) {
  return name === null ? savedSolver.remove() : savedSolver.set(name);
}
