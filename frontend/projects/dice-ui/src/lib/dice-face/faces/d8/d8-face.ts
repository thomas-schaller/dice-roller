import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'dice-d8-face',
  standalone: true,
  templateUrl: './d8-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D8Face {
  readonly value = input.required<number | '?' | undefined>();
}
