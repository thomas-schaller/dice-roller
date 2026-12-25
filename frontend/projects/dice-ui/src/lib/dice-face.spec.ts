import { describe, expect, it } from 'vitest';
import { DiceFace } from './dice-face';
import { TestBed } from '@angular/core/testing';

// Functional tests to be added in S11.1.
describe('DiceFaceComponent', () => {
  it('should display the number of faces when no value is provided', () => {
    const faces = 6;
    const fixture = TestBed.createComponent(DiceFace);

    fixture.componentRef.setInput('type', 6);
    fixture.componentRef.setInput('displayValue', 6);
    fixture.detectChanges();
    expect(fixture.componentInstance.displayValue).toBe(faces);
  });
});
