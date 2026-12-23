import { describe, expect, it } from 'vitest';
import { DICE_BOUNDS, DICE_TYPES } from '../../public-api.js';

describe('Métadonnées des dés', () => {
  it('déclare exactement les sept types de dés supportés', () => {
    expect(DICE_TYPES).toEqual([4, 6, 8, 10, 12, 20, 100]);
    expect(Object.keys(DICE_BOUNDS).map(Number)).toEqual([...DICE_TYPES]);
  });

  it('fige la liste des types et la table des bornes', () => {
    expect(Object.isFrozen(DICE_TYPES)).toBe(true);
    expect(Object.isFrozen(DICE_BOUNDS)).toBe(true);
  });

  it.each(DICE_TYPES)('fige les bornes du D%i', (faces) => {
    expect(Object.isFrozen(DICE_BOUNDS[faces])).toBe(true);
  });
});
