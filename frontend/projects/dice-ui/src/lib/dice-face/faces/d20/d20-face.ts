import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'dice-d20-face',
  standalone: true,
  templateUrl: './d20-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D20Face {
  readonly value = input.required<number | '?' | undefined>();
}
