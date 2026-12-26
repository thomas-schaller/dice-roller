import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D12Face } from './d12-face';

it('D12Face centers the result on the pentagonal face', () => {
  const fixture = TestBed.createComponent(D12Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const text = host.querySelector('text');
  expect(text?.getAttribute('x')).toBe('80');
  expect(text?.getAttribute('y')).toBe('80');
  expect(text?.getAttribute('font-size')).toBe('50');
});
