import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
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
  readonly applicationName = computed(() =>
    this.language() === 'fr' ? 'Lanceur de dés' : 'Dice Roller',
  );
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);

  constructor() {
    effect(() => {
      this.title.setTitle(this.applicationName());
      this.document.documentElement.lang = this.language();
    });
  }
}
