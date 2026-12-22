import type { DiceRollerPort, RollRequest, RollResult } from '@thomas-schaller/dice-contracts';

export class DiceRollerService {
  constructor(private readonly engine: DiceRollerPort) {}

  roll(request: RollRequest): Promise<RollResult> {
    return this.engine.roll(request, new AbortController().signal);
  }
}
