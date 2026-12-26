import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DICE_BOUNDS, type DiceType } from '@thomas-schaller/dice-contracts';

import type { DiceLanguage } from '../translations';

import { D8Face } from './faces/d8/d8-face';
import { D12Face } from './faces/d12/d12-face';
import { D20Face } from './faces/d20/d20-face';
import { D10Face } from './faces/d10/d10-face';

const englishNames: Record<DiceType, string> = {
  4: 'Four-sided die',
  6: 'Six-sided die',
  8: 'Eight-sided die',
  10: 'Ten-sided die',
  12: 'Twelve-sided die',
  20: 'Twenty-sided die',
  100: 'Percentile die',
};

const viewBoxes: Record<DiceType, string> = {
  4: '0 0 140 140',
  6: '0 0 140 140',
  8: '-8 0 156 150',
  10: '0 0 140 165',
  12: '0 0 160 160',
  20: '0 0 160 160',
  100: '0 0 140 165',
};

export type D6DisplayMode = 'pips' | 'numeric';

@Component({
  selector: 'dice-face',
  host: {
    '[attr.role]': "decorative() ? null : 'img'",
    '[attr.aria-hidden]': 'decorative() || null',
    '[attr.aria-label]': 'decorative() ? null : label()',
    '[class.percentile]': 'type() === 100',
  },
  imports: [D8Face, D12Face, D20Face, D10Face],
  standalone: true,
  templateUrl: './dice-face.html',
  styleUrl: './dice-face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiceFace {
  readonly type = input.required<DiceType>();
  readonly value = input<number>();
  readonly d6DisplayMode = input<D6DisplayMode>('pips');

  protected readonly displayValue = computed(() =>
    this.isInvalidValue() ? ('?' as const) : this.value(),
  );
  protected readonly isInvalidValue = computed(() => {
    const value = this.value();
    const { minValue, maxValue } = DICE_BOUNDS[this.type()];

    return (
      value !== undefined && (!Number.isInteger(value) || value < minValue || value > maxValue)
    );
  });

  readonly language = input<DiceLanguage>('fr');
  readonly decorative = input(false);

  protected readonly viewBox = computed(() => viewBoxes[this.type()]);
  protected readonly label = computed(() => {
    const french = this.language() === 'fr';
    const name = french ? `Dé à ${this.type()} faces` : englishNames[this.type()];
    if (this.value() === undefined) return name;
    const error = french ? 'valeur invalide' : 'invalid value';
    return name + (french ? ' : ' : ': ') + (this.isInvalidValue() ? error : this.value());
  });

  protected readonly faces = computed(() => {
    const value = this.value();
    if (this.type() !== 100) return [this.isInvalidValue() ? '?' : String(value ?? this.type())];
    if (value === undefined) return ['10', '0'];
    if (this.isInvalidValue()) return ['?', '?'];
    return [Math.floor(value / 10) + '0', String(value % 10)];
  });

  protected readonly secondaryDigits = computed(() => {
    const value = this.value();
    if (this.type() !== 4 || value === undefined || this.isInvalidValue()) return null;
    // Right and left vertices, indexed by the top result.
    return [
      [3, 2],
      [4, 1],
      [1, 4],
      [2, 3],
    ][value - 1];
  });
}
