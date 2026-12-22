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
});
