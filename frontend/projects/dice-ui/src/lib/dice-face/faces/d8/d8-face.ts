import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FaceValue } from '../face-value';

@Component({
  selector: 'dice-d8-face',
  standalone: true,
  templateUrl: './d8-face.html',
  styleUrls: ['../face.scss', './d8-face.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D8Face {
  readonly value = input.required<FaceValue>();
}
