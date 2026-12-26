import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FaceValue } from '../face-value';

@Component({
  selector: 'dice-d12-face',
  standalone: true,
  templateUrl: './d12-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D12Face {
  readonly value = input.required<FaceValue>();
}
