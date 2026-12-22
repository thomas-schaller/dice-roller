import { expect, it } from 'vitest';
import { NoOpDiceAnimationAdapter } from './no-op-dice-animation.js';
it('termine immédiatement sans modifier le résultat et refuse un signal déjà annulé', async () => {
  const adapter = new NoOpDiceAnimationAdapter();
  const result = { groups: [], total: 0 };
  await expect(adapter.animate(result, new AbortController().signal)).resolves.toBeUndefined();
  const controller = new AbortController();
  controller.abort();
  await expect(adapter.animate(result, controller.signal)).rejects.toMatchObject({
    code: 'CANCELLED',
  });
});
