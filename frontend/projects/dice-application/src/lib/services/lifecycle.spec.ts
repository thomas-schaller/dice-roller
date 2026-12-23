import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createRollRequest,
  createRollResult,
  type DiceAnimationPort,
  type DiceRollerPort,
} from '@thomas-schaller/dice-contracts';
import { DiceRollerService } from './dice-roller.service.js';
const request = createRollRequest({ groups: [{ faces: 6, quantity: 1, modifier: 0 }] });
const result = createRollResult({
  groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }],
  total: 4,
});
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function setup() {
  const roll = vi.fn<DiceRollerPort['roll']>().mockResolvedValue(result);
  const animate = vi.fn<DiceAnimationPort['animate']>().mockResolvedValue(undefined);
  const service = new DiceRollerService(
    { roll },
    { animate },
    { engineTimeoutMs: 100, animationTimeoutMs: 100 },
  );
  return { service, roll, animate };
}
afterEach(() => vi.useRealTimers());
describe('Cycle de vie du lancer', () => {
  it('notifie les phases et permet le désabonnement', async () => {
    const { service } = setup();
    const phases: string[] = [];
    const unsubscribe = service.subscribe((state) => phases.push(state.phase));
    await service.roll(request);
    expect(phases).toEqual(['ROLLING', 'ANIMATING', 'COMPLETED']);
    unsubscribe();
    service.reset();
    expect(phases).toHaveLength(3);
  });
  it('refuse un lancer concurrent sans perturber le premier', async () => {
    const { service, roll } = setup();
    const pending = deferred<typeof result>();
    roll.mockReturnValue(pending.promise);
    const first = service.roll(request);
    await expect(service.roll(request)).rejects.toMatchObject({ code: 'BUSY' });
    pending.resolve(result);
    await first;
    expect(roll).toHaveBeenCalledTimes(1);
  });
  it('annule une attente moteur, ignore une réponse tardive et permet un autre lancer', async () => {
    const { service, roll, animate } = setup();
    const pending = deferred<typeof result>();
    roll.mockReturnValueOnce(pending.promise);
    const operation = service.roll(request);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'CANCELLED' });
    service.cancel();
    await rejected;
    expect(roll.mock.calls[0]?.[1].aborted).toBe(true);
    pending.resolve(result);
    await Promise.resolve();
    expect(animate).not.toHaveBeenCalled();
    expect(service.state.phase).toBe('CANCELLED');
    await service.roll(request);
    expect(service.state.phase).toBe('COMPLETED');
  });
  it('conserve le dernier résultat après une erreur du moteur', async () => {
    const { service, roll } = setup();
    await service.roll(request);
    roll.mockRejectedValue(new Error('offline'));
    await expect(service.roll(request)).rejects.toMatchObject({ code: 'UNKNOWN_ERROR' });
    expect(service.state.result).toEqual(result);
  });
  it('limite le temps moteur même si son adaptateur ignore le signal', async () => {
    vi.useFakeTimers();
    const { service, roll, animate } = setup();
    roll.mockReturnValue(new Promise(() => {}));
    const operation = service.roll(request);
    const rejected = expect(operation).rejects.toMatchObject({
      code: 'TIMEOUT',
      parameters: { phase: 'engine' },
    });
    await vi.advanceTimersByTimeAsync(100);
    await rejected;
    expect(animate).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('conserve le résultat si le délai graphique expire', async () => {
    vi.useFakeTimers();
    const { service, animate } = setup();
    animate.mockReturnValue(new Promise(() => {}));
    const operation = service.roll(request);
    await vi.advanceTimersByTimeAsync(100);
    await expect(operation).resolves.toEqual(result);
    expect(service.state.warning?.code).toBe('TIMEOUT');
    expect(service.state.phase).toBe('COMPLETED');
    expect(vi.getTimerCount()).toBe(0);
  });
  it('passe la présentation sans perdre le résultat ni produire une erreur', async () => {
    const { service, animate } = setup();
    animate.mockReturnValue(new Promise(() => {}));
    const operation = service.roll(request);
    await vi.waitFor(() => expect(service.state.phase).toBe('ANIMATING'));
    service.skipAnimation();
    await expect(operation).resolves.toEqual(result);
    expect(service.state.warning).toBeNull();
  });
  it('nettoie sans nouvelle notification à la destruction', async () => {
    const { service, roll } = setup();
    roll.mockReturnValue(new Promise(() => {}));
    const observer = vi.fn();
    service.subscribe(observer);
    const operation = service.roll(request);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'CANCELLED' });
    service.dispose();
    await rejected;
    expect(observer).toHaveBeenCalledTimes(1);
    await expect(service.roll(request)).rejects.toMatchObject({ code: 'DISPOSED' });
  });
  it.each([
    { groups: [{ faces: 20, values: [4], modifier: 0, total: 4 }], total: 4 },
    { groups: [{ faces: 6, values: [4], modifier: 1, total: 5 }], total: 5 },
    { groups: [{ faces: 6, values: [4, 3], modifier: 0, total: 7 }], total: 7 },
    { groups: [{ faces: 6, values: [4], modifier: 0, total: 5 }], total: 5 },
    { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 5 },
  ] as const)('refuse une réponse incohérente sans animation : %j', async (invalid) => {
    const { service, roll, animate } = setup();
    roll.mockResolvedValue(invalid);
    await expect(service.roll(request)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    expect(animate).not.toHaveBeenCalled();
  });
  it('accepte un total négatif valide', async () => {
    const { service, roll } = setup();
    const negative = createRollResult({
      groups: [{ faces: 6, values: [4], modifier: -10, total: -6 }],
      total: -6,
    });
    roll.mockResolvedValue(negative);
    await expect(
      service.roll({ groups: [{ faces: 6, quantity: 1, modifier: -10 }] }),
    ).resolves.toEqual(negative);
  });
  it('accepte valeurs aux bornes sur un d10', async () => {
    const { service, roll } = setup();
    const d10 = createRollResult({
      groups: [{ faces: 10, values: [0, 9], modifier: 0, total: 9 }],
      total: 9,
    });
    roll.mockResolvedValue(d10);
    await expect(
      service.roll({ groups: [{ faces: 10, quantity: 2, modifier: 0 }] }),
    ).resolves.toEqual(d10);
  });
  it('accepte valeurs aux bornes sur un d100', async () => {
    const { service, roll } = setup();
    const d100 = createRollResult({
      groups: [{ faces: 100, values: [0, 99], modifier: 0, total: 99 }],
      total: 99,
    });
    roll.mockResolvedValue(d100);
    await expect(
      service.roll({ groups: [{ faces: 100, quantity: 2, modifier: 0 }] }),
    ).resolves.toEqual(d100);
  });
  it('accepte 0 sur un d10', async () => {
    const { service, roll } = setup();
    const d10 = createRollResult({
      groups: [{ faces: 10, values: [0], modifier: 0, total: 0 }],
      total: 0,
    });
    roll.mockResolvedValue(d10);
    await expect(
      service.roll({ groups: [{ faces: 10, quantity: 1, modifier: 0 }] }),
    ).resolves.toEqual(d10);
  });
  it('accepte 0 sur un d100', async () => {
    const { service, roll } = setup();
    const d100 = createRollResult({
      groups: [{ faces: 100, values: [0], modifier: 0, total: 0 }],
      total: 0,
    });
    roll.mockResolvedValue(d100);
    await expect(
      service.roll({ groups: [{ faces: 100, quantity: 1, modifier: 0 }] }),
    ).resolves.toEqual(d100);
  });
  it('accepte 99 sur un d100', async () => {
    const { service, roll } = setup();
    const d100 = createRollResult({
      groups: [{ faces: 100, values: [99], modifier: 0, total: 99 }],
      total: 99,
    });
    roll.mockResolvedValue(d100);
    await expect(
      service.roll({ groups: [{ faces: 100, quantity: 1, modifier: 0 }] }),
    ).resolves.toEqual(d100);
  });
  it('accepte 9 sur un d10', async () => {
    const { service, roll } = setup();
    const d10 = createRollResult({
      groups: [{ faces: 10, values: [9], modifier: 0, total: 9 }],
      total: 9,
    });
    roll.mockResolvedValue(d10);
    await expect(
      service.roll({ groups: [{ faces: 10, quantity: 1, modifier: 0 }] }),
    ).resolves.toEqual(d10);
  });
  it('valide la demande avant tout appel au moteur', async () => {
    const { service, roll } = setup();
    await expect(service.roll({ groups: [] })).rejects.toMatchObject({
      code: 'INVALID_GROUP_COUNT',
    });
    expect(roll).not.toHaveBeenCalled();
  });
  it('isole deux instances et efface le résultat à la réinitialisation', async () => {
    const first = setup();
    const second = setup();
    await first.service.roll(request);
    expect(second.service.state.result).toBeNull();
    first.service.reset();
    expect(first.service.state.phase).toBe('IDLE');
    expect(first.service.state.result).toBeNull();
  });
});
