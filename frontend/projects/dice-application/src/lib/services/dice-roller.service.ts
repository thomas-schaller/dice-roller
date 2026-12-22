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
    try {
      await this.animation.animate(result, new AbortController().signal);
    } catch {
      // Un incident de présentation ne doit pas faire perdre le résultat du moteur.
    }
    return result;
  }
}
