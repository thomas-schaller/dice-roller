import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { DICE_ANIMATION, provideDiceRoller } from '@thomas-schaller/dice-angular';
import { NoOpDiceAnimationAdapter } from '@thomas-schaller/dice-animation';
import { provideHttpDiceRoller } from '@thomas-schaller/dice-adapter-http';
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideDiceRoller({ engineTimeoutMs: 6000, animationTimeoutMs: 6000 }),
    provideHttpDiceRoller('/api/v1'),
    { provide: DICE_ANIMATION, useFactory: () => new NoOpDiceAnimationAdapter() },
  ],
};
