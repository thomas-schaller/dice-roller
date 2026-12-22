import { Component, signal } from '@angular/core';
import { DiceRoller, type DiceLanguage } from '@thomas-schaller/dice-ui';
@Component({
  selector: 'dice-root',
  standalone: true,
  imports: [DiceRoller],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly language = signal<DiceLanguage>('fr');
  readonly dark = signal(false);
}
