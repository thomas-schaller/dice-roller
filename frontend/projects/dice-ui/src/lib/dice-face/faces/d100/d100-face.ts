import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import type { FaceValue } from '../face-value';
import { D10Face } from '../d10/d10-face';

@Component({
  selector: 'dice-d100-face',
  standalone: true,
  templateUrl: './d100-face.html',
  imports: [D10Face],
  styleUrl: './d100-face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D100Face {
  readonly value = input.required<FaceValue>();

  protected readonly digits = computed(() => {
    const value = this.value();
    if (value === undefined) return { tens: 10, units: 0 };
    if (value === '?') return { tens: '?', units: '?' } as const;
    return {
      tens: value < 10 ? '00' : Math.floor(value / 10) * 10,
      units: value % 10,
    } as const;
  });
}
