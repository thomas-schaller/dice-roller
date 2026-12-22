import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DiceUi } from './dice-ui';

@Component({ imports: [DiceUi], template: '<dice-ui><button>Contenu hôte</button></dice-ui>' })
class Host {}

describe('Projection du squelette UI', () => {
  it('préserve le contenu et le focus clavier de l’hôte', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector('button');
    expect(button?.textContent).toBe('Contenu hôte');
    button?.focus();
    expect(document.activeElement).toBe(button);
  });
});
