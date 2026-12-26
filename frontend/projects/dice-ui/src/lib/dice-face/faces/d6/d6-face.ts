import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import type { FaceValue } from '../face-value';
export type D6DisplayMode = 'pips' | 'numeric';

@Component({
  selector: 'dice-d6-face',
  standalone: true,
  templateUrl: './d6-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D6Face {
  readonly value = input.required<FaceValue>();
  readonly displayMode = input<D6DisplayMode>('pips');
  protected readonly pips = computed(() => {
    const value = this.value();
    return typeof value === 'number' && this.displayMode() === 'pips' ? value : 0;
  });
}
