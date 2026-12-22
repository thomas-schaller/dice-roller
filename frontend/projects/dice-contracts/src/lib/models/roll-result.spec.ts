import { describe, expect, it } from 'vitest';
import { createRollResult } from './roll-result.js';

describe('Création d’un résultat de lancer', () => {
  it('protège les valeurs des modifications du tableau d’origine', () => {
    const values = [2, 5];

    const result = createRollResult({
      groups: [{ faces: 6, values, modifier: 3, total: 10 }],
      total: 10,
    });

    values[0] = 6;
    values.push(4);

    expect(result.groups[0]?.values).toEqual([2, 5]);
  });

  it('fige le résultat, son tableau et ses groupes', () => {
    const result = createRollResult({
      groups: [{ faces: 6, values: [2, 5], modifier: 3, total: 10 }],
      total: 10,
    });

    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.groups)).toBe(true);
    expect(Object.isFrozen(result.groups[0])).toBe(true);
    expect(Object.isFrozen(result.groups[0]?.values)).toBe(true);
  });

  it('conserve les groupes dans leur ordre initial', () => {
    const result = createRollResult({
      groups: [
        { faces: 6, values: [2, 5], modifier: 3, total: 10 },
        { faces: 20, values: [10], modifier: -1, total: 9 },
      ],
      total: 19,
    });
    expect(result.total).toBe(19);
    expect(result.groups).toEqual([
      { faces: 6, values: [2, 5], modifier: 3, total: 10 },
      { faces: 20, values: [10], modifier: -1, total: 9 },
    ]);
  });
});
