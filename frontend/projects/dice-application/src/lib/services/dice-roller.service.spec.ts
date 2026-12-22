import { describe, expect, it, vi } from 'vitest';
import {
  createRollRequest,
  createRollResult,
  InvalidRollResponseError,
  type DiceRollerPort,
  type DiceAnimationPort,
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
    const animation: DiceAnimationPort = {
      animate: vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined),
    };
    const service = new DiceRollerService(engine, animation);

    const result = await service.roll(request);

    expect(roll).toHaveBeenCalledTimes(1);
    expect(roll).toHaveBeenCalledWith(request, expect.any(AbortSignal));
    expect(result).toEqual(expectedResult);
  });

  it('présente le résultat du moteur avec l’animation', async () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });

    const expectedResult = createRollResult({
      groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }],
      total: 4,
    });

    const engine: DiceRollerPort = {
      roll: vi.fn<DiceRollerPort['roll']>().mockResolvedValue(expectedResult),
    };
    const animate = vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined);
    const animation: DiceAnimationPort = { animate };
    const service = new DiceRollerService(engine, animation);

    const result = await service.roll(request);

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith(expectedResult, expect.any(AbortSignal));
    expect(result).toEqual(expectedResult);
  });

  it('attend la fin de l’animation avant de terminer le lancer', async () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });

    const expectedResult = createRollResult({
      groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }],
      total: 4,
    });

    const engine: DiceRollerPort = {
      roll: vi.fn<DiceRollerPort['roll']>().mockResolvedValue(expectedResult),
    };

    let finishAnimation!: () => void;
    const animationFinished = new Promise<void>((resolve) => {
      finishAnimation = resolve;
    });

    const animate = vi.fn<DiceAnimationPort['animate']>().mockReturnValue(animationFinished);

    const animation: DiceAnimationPort = { animate };
    const service = new DiceRollerService(engine, animation);

    let completed = false;
    const operation = service.roll(request).then((result) => {
      completed = true;
      return result;
    });

    await vi.waitFor(() => {
      expect(animate).toHaveBeenCalledTimes(1);
    });

    expect(completed).toBe(false);

    finishAnimation();

    await expect(operation).resolves.toEqual(expectedResult);
    expect(completed).toBe(true);
  });

  it('conserve le résultat sans relancer le moteur si l’animation échoue', async () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });
    const expectedResult = createRollResult({
      groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }],
      total: 4,
    });
    const roll = vi.fn<DiceRollerPort['roll']>().mockResolvedValue(expectedResult);
    const animate = vi
      .fn<DiceAnimationPort['animate']>()
      .mockRejectedValue(new Error('Animation indisponible'));
    const service = new DiceRollerService({ roll }, { animate });

    await expect(service.roll(request)).resolves.toEqual(expectedResult);
    expect(service.state.warning?.code).toBe('ANIMATION_ERROR');

    expect(roll).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith(expectedResult, expect.any(AbortSignal));
  });

  it('propage une erreur du moteur sans démarrer l’animation', async () => {
    const request = createRollRequest({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });
    const error = new Error('Moteur indisponible');
    const roll = vi.fn<DiceRollerPort['roll']>().mockRejectedValue(error);
    const animate = vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined);
    const service = new DiceRollerService({ roll }, { animate });

    await expect(service.roll(request)).rejects.toMatchObject({
      code: 'UNKNOWN_ERROR',
      cause: error,
    });

    expect(roll).toHaveBeenCalledTimes(1);
    expect(animate).not.toHaveBeenCalled();
  });

  it.each([0, 1, 3])(
    'refuse une réponse de %i groupes quand deux sont demandés',
    async (actualGroupCount) => {
      const request = createRollRequest({
        groups: [
          { faces: 6, quantity: 1, modifier: 0 },
          { faces: 6, quantity: 1, modifier: 0 },
        ],
      });
      const invalidResult = createRollResult({
        groups: Array.from({ length: actualGroupCount }, () => ({
          faces: 6 as const,
          values: [4],
          modifier: 0,
          total: 4,
        })),
        total: actualGroupCount * 4,
      });
      const roll = vi.fn<DiceRollerPort['roll']>().mockResolvedValue(invalidResult);
      const animate = vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined);
      const service = new DiceRollerService({ roll }, { animate });

      const operation = service.roll(request);
      await expect(operation).rejects.toBeInstanceOf(InvalidRollResponseError);
      await expect(operation).rejects.toMatchObject({
        code: 'INVALID_RESPONSE',
        parameters: { expectedGroupCount: 2, actualGroupCount },
      });

      expect(roll).toHaveBeenCalledTimes(1);
      expect(animate).not.toHaveBeenCalled();
    },
  );

  it('accepte une réponse contenant les deux groupes demandés', async () => {
    const request = createRollRequest({
      groups: [
        { faces: 6, quantity: 1, modifier: 0 },
        { faces: 20, quantity: 1, modifier: 0 },
      ],
    });
    const expectedResult = createRollResult({
      groups: [
        { faces: 6, values: [4], modifier: 0, total: 4 },
        { faces: 20, values: [12], modifier: 0, total: 12 },
      ],
      total: 16,
    });
    const roll = vi.fn<DiceRollerPort['roll']>().mockResolvedValue(expectedResult);
    const animate = vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined);
    const service = new DiceRollerService({ roll }, { animate });

    await expect(service.roll(request)).resolves.toEqual(expectedResult);

    expect(roll).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith(expectedResult, expect.any(AbortSignal));
  });
});
