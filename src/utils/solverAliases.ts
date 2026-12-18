import aliases from '../../solver-aliases.json';

const solverAliases = new Map(Object.entries(aliases));

export function resolveSolverAlias(name: string | null): string | null {
  return name === null ? null : solverAliases.get(name) ?? name;
}
