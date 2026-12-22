import { describe, expect, it, vi } from 'vitest';
import {
  createRollRequest,
  createRollResult,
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

    await expect(service.roll(request)).resolves.toBe(expectedResult);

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

    await expect(service.roll(request)).rejects.toBe(error);

    expect(roll).toHaveBeenCalledTimes(1);
    expect(animate).not.toHaveBeenCalled();
  });
});
