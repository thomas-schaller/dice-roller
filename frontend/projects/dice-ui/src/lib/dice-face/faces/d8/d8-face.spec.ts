import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D8Face } from './d8-face';

it('D8Face aligns the lateral edges with the central triangle', () => {
  const fixture = TestBed.createComponent(D8Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const sides = host.querySelector('path')?.getAttribute('d');
  expect(sides).toContain('L18 62 L18 96.067');
  expect(sides).toContain('L122 62 L122 96.067');
  expect(host.querySelector('text')?.getAttribute('font-size')).toBe('48');
});
