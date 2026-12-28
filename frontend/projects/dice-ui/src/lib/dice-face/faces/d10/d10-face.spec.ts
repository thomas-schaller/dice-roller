import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D10Face } from './d10-face';

it('D10Face preserves the double zero on the percentile tens die', () => {
  const fixture = TestBed.createComponent(D10Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  fixture.componentRef.setInput('value', '00');
  fixture.detectChanges();
  expect(host.querySelector('text')?.textContent?.trim()).toBe('00');
  expect(host.querySelector('text')?.getAttribute('font-size')).toBe('40');
  expect(host.querySelector('path')?.getAttribute('d')).toContain('L70 135');
});
