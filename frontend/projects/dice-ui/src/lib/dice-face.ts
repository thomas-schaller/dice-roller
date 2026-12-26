import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DICE_BOUNDS, type DiceType } from '@thomas-schaller/dice-contracts';

export type D6DisplayMode = 'pips' | 'numeric';

@Component({
  selector: 'dice-face',
  standalone: true,
  templateUrl: './dice-face.html',
  styleUrl: './dice-face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiceFace {
  readonly type = input.required<DiceType>();
  readonly value = input<number>();
  readonly d6DisplayMode = input<D6DisplayMode>('pips');

  protected readonly isInvalidValue = computed(() => {
    const value = this.value();
    const { minValue, maxValue } = DICE_BOUNDS[this.type()];

    return (
      value !== undefined && (!Number.isInteger(value) || value < minValue || value > maxValue)
    );
  });
}
