import { solverSearchKey } from '../solverSearchKey';

test('keeps non-Latin marks and emoji while matching composed and decomposed Latin accents', () => {
  expect(solverSearchKey('Éloïse')).toBe(solverSearchKey('E\u0301loi\u0308se'));
  expect(solverSearchKey('Éloïse')).toBe('eloise');
  expect(solverSearchKey('कि')).toBe('कि');
  expect(solverSearchKey('Δημήτρης')).toBe('δημήτρης');
  expect(solverSearchKey('👩🏽‍💻')).toBe('👩🏽‍💻');
});
