import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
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
  readonly value = input.required<number | '?' | undefined>();
  protected readonly digits = computed<[string, string]>(() => {
    const value = this.value();
    if (value === undefined) return ['10', '0'];
    if (value === '?') return ['?', '?'];
    return [Math.floor(value / 10) + '0', String(value % 10)];
  });
}
