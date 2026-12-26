import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D4Face } from './d4-face';

it('D4Face rotates secondary digits around the triangle centroid', () => {
  const fixture = TestBed.createComponent(D4Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  expect(
    Array.from(host.querySelectorAll('text[transform]'), (node) => node.getAttribute('transform')),
  ).toEqual(['rotate(120,70,83.591)', 'rotate(240,70,83.591)']);
});
