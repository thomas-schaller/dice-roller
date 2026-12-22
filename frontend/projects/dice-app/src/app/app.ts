import { Component } from '@angular/core';
import { DiceUi } from '@thomas-schaller/dice-ui';

@Component({
  selector: 'dice-root',
  standalone: true,
  imports: [DiceUi],
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
