import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { App } from './app';
import { appConfig } from './app.config';
it('compose le lanceur natif sans lancer automatique', async () => {
  TestBed.configureTestingModule({ imports: [App], providers: appConfig.providers });
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  expect((fixture.nativeElement as HTMLElement).querySelector('dice-roller')).not.toBeNull();
  expect((fixture.nativeElement as HTMLElement).textContent).toContain('À vous de jouer');
});
