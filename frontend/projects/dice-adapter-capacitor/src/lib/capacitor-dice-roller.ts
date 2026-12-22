import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { registerPlugin } from '@capacitor/core';
import { DICE_ROLLER } from '@thomas-schaller/dice-angular';
import {
  DiceError,
  isRecord,
  normalizeDiceError,
  parseRollResult,
  validateRollRequest,
  type DiceRollerPort,
  type RollRequest,
  type RollResult,
} from '@thomas-schaller/dice-contracts';
export interface NativeDicePlugin {
  roll(request: {
    groups: { faces: number; quantity: number; modifier: number }[];
  }): Promise<unknown>;
}
function nativeError(error: unknown): DiceError {
  if (error instanceof DiceError) return error;
  if (isRecord(error) && error['code'] === 'INVALID_REQUEST')
    return new DiceError('INVALID_REQUEST', {}, { cause: error });
  return normalizeDiceError(error, 'NATIVE_ERROR');
}
export class CapacitorDiceRollerAdapter implements DiceRollerPort {
  constructor(
    private readonly plugin: NativeDicePlugin = registerPlugin<NativeDicePlugin>('DiceRoller'),
    private readonly timeoutMs = 3000,
  ) {
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0)
      throw new DiceError('INVALID_CONFIGURATION', { field: 'timeoutMs' });
  }
  async roll(request: RollRequest, signal: AbortSignal): Promise<RollResult> {
    if (signal.aborted) throw new DiceError('CANCELLED');
    validateRollRequest(request);
    try {
      const received = await new Promise<unknown>((resolve, reject) => {
        let settled = false;
        const finish = (action: () => void): void => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          signal.removeEventListener('abort', abort);
          action();
        };
        const abort = (): void => finish(() => reject(new DiceError('CANCELLED')));
        const timer = setTimeout(
          () => finish(() => reject(new DiceError('TIMEOUT', { phase: 'native' }))),
          this.timeoutMs,
        );
        signal.addEventListener('abort', abort, { once: true });
        try {
          void this.plugin.roll({ groups: request.groups.map((group) => ({ ...group })) }).then(
            (value) => finish(() => resolve(value)),
            (error: unknown) => finish(() => reject(nativeError(error))),
          );
        } catch (error) {
          finish(() => reject(nativeError(error)));
        }
      });
      return parseRollResult(received);
    } catch (error) {
      if (error instanceof DiceError) throw error;
      if (isRecord(error) && error['code'] === 'INVALID_REQUEST')
        throw new DiceError('INVALID_REQUEST', {}, { cause: error });
      throw normalizeDiceError(error, 'NATIVE_ERROR');
    }
  }
}
export function provideCapacitorDiceRoller(timeoutMs = 3000): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: DICE_ROLLER,
      useFactory: () => new CapacitorDiceRollerAdapter(undefined, timeoutMs),
    },
  ]);
}
