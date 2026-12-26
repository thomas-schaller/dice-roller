import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FaceValue } from '../face-value';

@Component({
  selector: 'dice-d10-face',
  standalone: true,
  templateUrl: './d10-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D10Face {
  readonly value = input.required<FaceValue | '00'>();
}
