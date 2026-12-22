import {
  DiceError,
  type DiceAnimationPort,
  type RollResult,
} from '@thomas-schaller/dice-contracts';
export class NoOpDiceAnimationAdapter implements DiceAnimationPort {
  animate(_result: RollResult, signal: AbortSignal): Promise<void> {
    return signal.aborted ? Promise.reject(new DiceError('CANCELLED')) : Promise.resolve();
  }
}
