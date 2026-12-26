import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { D6Face } from './d6-face';

it('D6Face switches from pips to a number without changing the result', () => {
  const fixture = TestBed.createComponent(D6Face);
  fixture.componentRef.setInput('value', 3);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  expect(host.querySelectorAll('circle')).toHaveLength(3);
  fixture.componentRef.setInput('displayMode', 'numeric');
  fixture.detectChanges();
  expect(host.querySelector('circle')).toBeNull();
  expect(host.querySelector('text')?.textContent?.trim()).toBe('3');
});
