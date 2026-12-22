import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { DiceRollerService } from '@thomas-schaller/dice-application';
import {
  DICE_ROLLER,
  DICE_ANIMATION,
  DiceRollerFacade,
  provideDiceRollerInstance,
} from './providers';
const request = { groups: [{ faces: 6 as const, quantity: 1, modifier: 0 }] };
const result = { groups: [{ faces: 6 as const, values: [4], modifier: 0, total: 4 }], total: 4 };
function instance() {
  return createEnvironmentInjector(
    [
      ...provideDiceRollerInstance(),
      { provide: DICE_ROLLER, useValue: { roll: vi.fn().mockResolvedValue(result) } },
      { provide: DICE_ANIMATION, useValue: { animate: vi.fn().mockResolvedValue(undefined) } },
    ],
    TestBed.inject(EnvironmentInjector),
  );
}
it('isole les services et adapte leur état en Signals', async () => {
  const first = instance();
  const second = instance();
  try {
    const facade = first.get(DiceRollerFacade);
    expect(facade.service).not.toBe(second.get(DiceRollerService));
    await facade.service.roll(request);
    expect(facade.state().phase).toBe('COMPLETED');
    expect(second.get(DiceRollerService).state.result).toBeNull();
  } finally {
    first.destroy();
    second.destroy();
  }
});
it('détruit aussi un service utilisé directement sans instancier la façade', async () => {
  const injector = instance();
  const service = injector.get(DiceRollerService);
  injector.destroy();
  await expect(service.roll(request)).rejects.toMatchObject({ code: 'DISPOSED' });
});
