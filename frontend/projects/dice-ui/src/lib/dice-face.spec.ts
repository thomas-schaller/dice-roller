import { describe, expect, it } from 'vitest';
import { DiceFace } from './dice-face';
import { TestBed } from '@angular/core/testing';

describe('DiceFace', () => {
  it('should display the number of faces when no value is provided', () => {
    const faces = 6;
    const fixture = TestBed.createComponent(DiceFace);

    fixture.componentRef.setInput('type', faces);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('svg text')?.textContent?.trim()).toBe(String(faces));
  });
  it('should display the provided value in numeric mode', () => {
    const faces = 6;
    const value = 3;
    const fixture = TestBed.createComponent(DiceFace);

    fixture.componentRef.setInput('d6DisplayMode', 'numeric');
    fixture.componentRef.setInput('type', faces);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('svg text')?.textContent?.trim()).toBe(String(value));
  });
  it('should display one centered pip in default mode', () => {
    const faces = 6;
    const value = 1;
    const fixture = TestBed.createComponent(DiceFace);

    fixture.componentRef.setInput('type', faces);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('svg circle').length).toBe(1);
    expect(element.querySelector('svg circle')?.getAttribute('cx')).toBe('70');
    expect(element.querySelector('svg circle')?.getAttribute('cy')).toBe('70');
    expect(element.querySelector('svg text')).toBeNull();
  });
  it('should display two diagonal pips in default mode', () => {
    const faces = 6;
    const value = 2;
    const fixture = TestBed.createComponent(DiceFace);

    fixture.componentRef.setInput('type', faces);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('svg circle').length).toBe(2);
    expect(element.querySelectorAll('svg circle').item(0)?.getAttribute('cx')).toBe('38');
    expect(element.querySelectorAll('svg circle').item(0)?.getAttribute('cy')).toBe('38');
    expect(element.querySelectorAll('svg circle').item(1)?.getAttribute('cx')).toBe('102');
    expect(element.querySelectorAll('svg circle').item(1)?.getAttribute('cy')).toBe('102');
    expect(element.querySelector('svg text')).toBeNull();
  });
});
