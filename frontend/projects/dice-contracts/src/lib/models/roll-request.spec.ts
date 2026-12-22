import { describe, expect, it } from 'vitest';
import { createRollRequest } from './roll-request.js';

describe('Création d’une demande de lancer', () => {
  it('protège la demande des modifications de ses données d’origine', () => {
    const group = {
      faces: 6 as const,
      quantity: 1,
      modifier: 0,
    };
    const groups = [group];

    const request = createRollRequest({ groups });

    group.quantity = 3;
    groups.push({ faces: 6, quantity: 2, modifier: 0 });

    expect(request.groups).toEqual([{ faces: 6, quantity: 1, modifier: 0 }]);
  });

  it('fige la demande, son tableau et ses groupes', () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });

    expect(Object.isFrozen(request)).toBe(true);
    expect(Object.isFrozen(request.groups)).toBe(true);
    expect(Object.isFrozen(request.groups[0])).toBe(true);
  });

  it('conserve les groupes dans leur ordre initial', () => {
    const request = createRollRequest({
      groups: [
        { faces: 6, quantity: 2, modifier: 3 },
        { faces: 20, quantity: 1, modifier: -1 },
      ],
    });

    expect(request.groups).toEqual([
      { faces: 6, quantity: 2, modifier: 3 },
      { faces: 20, quantity: 1, modifier: -1 },
    ]);
  });
});
