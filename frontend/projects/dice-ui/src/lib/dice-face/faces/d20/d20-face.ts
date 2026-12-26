import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FaceValue } from '../face-value';

@Component({
  selector: 'dice-d20-face',
  standalone: true,
  templateUrl: './d20-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D20Face {
  readonly value = input.required<FaceValue>();
}
