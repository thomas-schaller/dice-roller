import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D20Face } from './d20-face';

it('D20Face centers the result in the upper triangle', () => {
  const fixture = TestBed.createComponent(D20Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const text = host.querySelector('text');
  expect(text?.getAttribute('y')).toBe('88.271');
  expect(text?.getAttribute('font-size')).toBe('39');
});
