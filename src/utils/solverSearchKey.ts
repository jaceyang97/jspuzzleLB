export function solverSearchKey(value: string): string {
  return value.toLocaleLowerCase()
    .normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC');
}
