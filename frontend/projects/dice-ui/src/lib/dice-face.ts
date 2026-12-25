import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type DiceType } from '@thomas-schaller/dice-contracts';

@Component({
  selector: 'dice-face',
  standalone: true,
  templateUrl: './dice-face.html',
  styleUrl: './dice-face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiceFace {
  readonly type = input.required<DiceType>();
<<<<<<< HEAD
  readonly displayValue = input.required<number>();
=======
  readonly value = input<number>();
>>>>>>> e982be0 (add test to test display value when no display is provided)
}
