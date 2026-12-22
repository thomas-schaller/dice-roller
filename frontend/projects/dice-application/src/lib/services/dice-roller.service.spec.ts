import { describe, expect, it, vi } from 'vitest';
import {
  createRollRequest,
  createRollResult,
  type DiceRollerPort,
} from '@thomas-schaller/dice-contracts';
import { DiceRollerService } from './dice-roller.service.js';

describe('Service de lancer', () => {
  it('transmet la demande une seule fois et restitue le résultat du moteur', async () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });

    const expectedResult = createRollResult({
      groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }],
      total: 4,
    });

    const roll = vi.fn<DiceRollerPort['roll']>().mockResolvedValue(expectedResult);

    const engine: DiceRollerPort = { roll };
    const service = new DiceRollerService(engine);

    const result = await service.roll(request);

    expect(roll).toHaveBeenCalledTimes(1);
    expect(roll).toHaveBeenCalledWith(request, expect.any(AbortSignal));
    expect(result).toEqual(expectedResult);
  });
});
