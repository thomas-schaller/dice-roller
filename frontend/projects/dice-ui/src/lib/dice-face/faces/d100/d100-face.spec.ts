import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D100Face } from './d100-face';

it('D100Face reuses both D10 faces across a change of decade', () => {
  const fixture = TestBed.createComponent(D100Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const dice = host.querySelectorAll('dice-d10-face');
  expect(dice).toHaveLength(2);
  expect(dice[0]?.textContent?.trim()).toBe('00');
  fixture.componentRef.setInput('value', 40);
  fixture.detectChanges();
  expect(dice[0]?.textContent?.trim()).toBe('40');
  expect(dice[1]?.textContent?.trim()).toBe('0');
});
