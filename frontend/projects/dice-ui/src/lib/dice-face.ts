import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type DiceType } from '@thomas-schaller/dice-contracts';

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
}
