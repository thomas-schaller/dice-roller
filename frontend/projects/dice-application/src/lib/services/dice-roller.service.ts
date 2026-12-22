import { InvalidRollResponseError } from '@thomas-schaller/dice-contracts';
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
    if (result.groups.length !== request.groups.length) {
      throw new InvalidRollResponseError({
        expectedGroupCount: request.groups.length,
        actualGroupCount: result.groups.length,
      });
    }
    try {
      await this.animation.animate(result, new AbortController().signal);
    } catch {
      // Un incident de présentation ne doit pas faire perdre le résultat du moteur.
    }
    return result;
  }
}
