import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import type { FaceValue } from '../face-value';

@Component({
  selector: 'dice-d4-face',
  standalone: true,
  templateUrl: './d4-face.html',
  styleUrls: ['../face.scss', './d4-face.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D4Face {
  readonly value = input.required<FaceValue>();
  protected readonly secondaryDigits = computed(() => {
    const value = this.value();
    if (typeof value !== 'number') return null;
    // Right and left vertices, indexed by the top result.
    return [
      [3, 2],
      [4, 1],
      [1, 4],
      [2, 3],
    ][value - 1];
  });
}
