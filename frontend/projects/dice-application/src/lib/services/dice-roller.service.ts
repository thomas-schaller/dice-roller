import type {
  DiceAnimationPort,
  DiceRollerPort,
  RollRequest,
  RollResult,
} from '@thomas-schaller/dice-contracts';

export class DiceRollerService {
  constructor(
    private readonly engine: DiceRollerPort,
    private readonly animation: DiceAnimationPort,
  ) {}

  async roll(request: RollRequest): Promise<RollResult> {
    const result = await this.engine.roll(request, new AbortController().signal);
    await this.animation.animate(result, new AbortController().signal);
    return result;
  }
}
