import { DOCUMENT } from '@angular/common';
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
  const element = fixture.nativeElement as HTMLElement;
  expect(element.querySelector('.intro, footer, dice-roller header')).toBeNull();
  expect(element.querySelector('.brand img')?.getAttribute('src')).toBe('dice_launcher_art.png');
});
it('actualise le nom, le titre et la langue du document sans rechargement', async () => {
  TestBed.configureTestingModule({ imports: [App], providers: appConfig.providers });
  const document = TestBed.inject(DOCUMENT);
  const originalTitle = document.title;
  const originalLanguage = document.documentElement.lang;
  const fixture = TestBed.createComponent(App);
  const element = fixture.nativeElement as HTMLElement;
  try {
    fixture.detectChanges();
    await fixture.whenStable();
    const assertLanguage = (language: string, name: string) => {
      expect(element.querySelector('.brand')?.textContent?.trim()).toBe(name);
      expect(element.querySelector('footer')).toBeNull();
      expect(document.title).toBe(name);
      expect(document.documentElement.lang).toBe(language);
    };
    assertLanguage('fr', 'Lanceur de dés');
    element.querySelector<HTMLButtonElement>('nav button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    assertLanguage('en', 'Dice Roller');
    element.querySelector<HTMLButtonElement>('nav button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    assertLanguage('fr', 'Lanceur de dés');
  } finally {
    fixture.destroy();
    document.title = originalTitle;
    document.documentElement.lang = originalLanguage;
  }
});
