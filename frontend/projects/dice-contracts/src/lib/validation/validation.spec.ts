import { describe, expect, it } from 'vitest';
import { parseRollResult, validateRollRequest } from './validation.js';
const request = { groups: [{ faces: 6, quantity: 1, modifier: 0 }] };
const result = { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 4 };
const diceMetaInformation = [
  [4, 1, 4],
  [6, 1, 6],
  [8, 1, 8],
  [10, 0, 9],
  [12, 1, 12],
  [20, 1, 20],
  [100, 0, 99],
] as const;

describe('Validation des frontières', () => {
  it.each([
    null,
    {},
    { groups: [] },
    { groups: Array(21).fill(request.groups[0]) },
    { groups: [{ faces: 3, quantity: 1, modifier: 0 }] },
    { groups: [{ faces: 6, quantity: 0, modifier: 0 }] },
    { groups: [{ faces: 6, quantity: 101, modifier: 0 }] },
    { groups: [{ faces: 6, quantity: 1.5, modifier: 0 }] },
    { groups: [{ faces: 6, quantity: 1, modifier: 2147483648 }] },
  ])('refuse une demande invalide : %j', (value) => {
    expect(() => validateRollRequest(value)).toThrow();
  });
  it('accepte les bornes et les sept types', () => {
    for (const faces of [4, 6, 8, 10, 12, 20, 100]) {
      expect(() =>
        validateRollRequest({ groups: [{ faces, quantity: 100, modifier: -2147483648 }] }),
      ).not.toThrow();
    }
  });
  it.each([
    null,
    {},
    { ...result, total: NaN },
    { ...result, total: '4' },
    { groups: [{ ...result.groups[0], values: [7] }], total: 7 },
    { groups: [{ ...result.groups[0], values: [1.5] }], total: 1.5 },
  ])('refuse une réponse externe invalide : %j', (value) => {
    expect(() => parseRollResult(value)).toThrow();
  });
  it('copie et fige une réponse externe sans modifier la source', () => {
    const source = structuredClone(result);
    const parsed = parseRollResult(source);
    source.groups[0]!.values[0] = 1;
    expect(parsed.groups[0]?.values).toEqual([4]);
    expect(Object.isFrozen(parsed.groups[0]?.values)).toBe(true);
    expect(Object.isFrozen(source)).toBe(false);
  });
  it('refuse les trous dans les tableaux de groupes et de valeurs', () => {
    const holes: unknown[] = [];
    holes.length = 1;
    expect(() => validateRollRequest({ groups: holes })).toThrow();
    expect(() => parseRollResult({ groups: holes, total: 0 })).toThrow();
    expect(() =>
      parseRollResult({ groups: [{ faces: 6, values: holes, modifier: 0, total: 0 }], total: 0 }),
    ).toThrow();
  });

  it.each(diceMetaInformation)(
    'accepte les valeurs aux bornes du D%i [%i, %i]',
    (faces, min, max) => {
      const result = {
        groups: [
          {
            faces,
            values: [min, max],
            modifier: 0,
            total: min + max,
          },
        ],
        total: min + max,
      };

      expect(parseRollResult(result)).toEqual(result);
    },
  );

  it.each(diceMetaInformation)(
    'refuse les valeurs hors bornes du D%i [%i, %i]',
    (faces, min, max) => {
      const invalids = [min - 1, max + 1];
      for (const value of invalids) {
        const result = {
          groups: [
            {
              faces,
              values: [value],
              modifier: 0,
              total: value,
            },
          ],
          total: value,
        };
        expect(() => parseRollResult(result)).toThrow(
          expect.objectContaining({ code: 'INVALID_RESPONSE' }),
        );
      }
    },
  );
});
