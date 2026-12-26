import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'dice-d12-face',
  standalone: true,
  templateUrl: './d12-face.html',
  styleUrl: '../face.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class D12Face {
  readonly value = input.required<number | '?' | undefined>();
}
