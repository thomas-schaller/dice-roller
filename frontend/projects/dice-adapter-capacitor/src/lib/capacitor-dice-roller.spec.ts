import { afterEach, expect, it, vi } from 'vitest';
import { CapacitorDiceRollerAdapter, type NativeDicePlugin } from './capacitor-dice-roller';
const request = { groups: [{ faces: 6 as const, quantity: 1, modifier: 0 }] };
const result = { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 4 };
afterEach(() => vi.useRealTimers());
it('appelle le plugin une seule fois avec son DTO et fige le résultat', async () => {
  const roll = vi.fn<NativeDicePlugin['roll']>().mockResolvedValue(result);
  const received = await new CapacitorDiceRollerAdapter({ roll }).roll(
    request,
    new AbortController().signal,
  );
  expect(roll).toHaveBeenCalledExactlyOnceWith(request);
  expect(received).toEqual(result);
  expect(Object.isFrozen(received)).toBe(true);
});
it('annule logiquement sans accepter une réponse native tardive', async () => {
  let resolve!: (value: unknown) => void;
  const roll = vi.fn<NativeDicePlugin['roll']>().mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const controller = new AbortController();
  const operation = new CapacitorDiceRollerAdapter({ roll }).roll(request, controller.signal);
  const rejected = expect(operation).rejects.toMatchObject({ code: 'CANCELLED' });
  controller.abort();
  await rejected;
  resolve(result);
  await Promise.resolve();
  expect(roll).toHaveBeenCalledTimes(1);
});
it('applique un délai sans retry', async () => {
  vi.useFakeTimers();
  const roll = vi.fn<NativeDicePlugin['roll']>().mockReturnValue(new Promise(() => {}));
  const operation = new CapacitorDiceRollerAdapter({ roll }, 100).roll(
    request,
    new AbortController().signal,
  );
  const rejected = expect(operation).rejects.toMatchObject({ code: 'TIMEOUT' });
  await vi.advanceTimersByTimeAsync(100);
  await rejected;
  expect(roll).toHaveBeenCalledTimes(1);
});
it('refuse les données natives invalides', async () => {
  const roll = vi.fn<NativeDicePlugin['roll']>().mockResolvedValue(null);
  await expect(
    new CapacitorDiceRollerAdapter({ roll }).roll(request, new AbortController().signal),
  ).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
});
