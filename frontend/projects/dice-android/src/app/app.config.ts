import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

import { DICE_ANIMATION, provideDiceRoller } from '@thomas-schaller/dice-angular';
import { NoOpDiceAnimationAdapter } from '@thomas-schaller/dice-animation';
import { provideCapacitorDiceRoller } from '@thomas-schaller/dice-adapter-capacitor';
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideDiceRoller({ engineTimeoutMs: 4000, animationTimeoutMs: 6000 }),
    provideCapacitorDiceRoller(),
    { provide: DICE_ANIMATION, useFactory: () => new NoOpDiceAnimationAdapter() },
  ],
};
