import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DICE_BOUNDS, type DiceType } from '@thomas-schaller/dice-contracts';

import type { DiceLanguage } from '../translations';
import type { FaceValue } from './faces/face-value';
import { D4Face } from './faces/d4/d4-face';
import { D6Face, type D6DisplayMode } from './faces/d6/d6-face';
import { D8Face } from './faces/d8/d8-face';
import { D10Face } from './faces/d10/d10-face';
import { D12Face } from './faces/d12/d12-face';
import { D20Face } from './faces/d20/d20-face';
import { D100Face } from './faces/d100/d100-face';

const englishNames: Record<DiceType, string> = {
  4: 'Four-sided die',
  6: 'Six-sided die',
  8: 'Eight-sided die',
  10: 'Ten-sided die',
  12: 'Twelve-sided die',
  20: 'Twenty-sided die',
  100: 'Percentile die',
};

export type { D6DisplayMode } from './faces/d6/d6-face';

@Component({
  selector: 'dice-face',
  host: {
    '[attr.role]': "decorative() ? null : 'img'",
    '[attr.aria-hidden]': 'decorative() || null',
    '[attr.aria-label]': 'decorative() ? null : label()',
    '[class.percentile]': 'type() === 100 && value() !== undefined',
  },
  imports: [D4Face, D6Face, D8Face, D10Face, D12Face, D20Face, D100Face],
  standalone: true,
  templateUrl: './dice-face.html',
  styleUrl: './dice-face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiceFace {
  readonly type = input.required<DiceType>();
  readonly value = input<number>();
  readonly d6DisplayMode = input<D6DisplayMode>('pips');

  readonly language = input<DiceLanguage>('fr');
  readonly decorative = input(false);

  protected readonly displayValue = computed<FaceValue>(() => {
    const value = this.value();
    if (value === undefined) return undefined;
    const { minValue, maxValue } = DICE_BOUNDS[this.type()];
    return Number.isInteger(value) && value >= minValue && value <= maxValue ? value : '?';
  });

  protected readonly label = computed(() => {
    const french = this.language() === 'fr';
    const name = french ? `Dé à ${this.type()} faces` : englishNames[this.type()];
    const value = this.displayValue();
    if (value === undefined) return name;
    const error = french ? 'valeur invalide' : 'invalid value';
    return name + (french ? ' : ' : ': ') + (value === '?' ? error : value);
  });
}
