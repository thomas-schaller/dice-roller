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

  it.each([
    {
      value: 1,
      expectedCoordinates: [{ cx: '70', cy: '70' }],
    },
    {
      value: 2,
      expectedCoordinates: [
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
      ],
    },
    {
      value: 3,
      expectedCoordinates: [
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '70', cy: '70' },
      ],
    },
    {
      value: 4,
      expectedCoordinates: [
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
      ],
    },
    {
      value: 5,
      expectedCoordinates: [
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
        { cx: '70', cy: '70' },
      ],
    },
    {
      value: 6,
      expectedCoordinates: [
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
        { cx: '38', cy: '70' },
        { cx: '102', cy: '70' },
      ],
    },
  ])(
    'should display $value pips at expected coordinates in default mode',
    ({ value, expectedCoordinates }) => {
      const faces = 6;
      const fixture = TestBed.createComponent(DiceFace);

      fixture.componentRef.setInput('type', faces);
      fixture.componentRef.setInput('value', value);
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      const circles = element.querySelectorAll('svg circle');

      const coordinates = Array.from(circles, (circle) => ({
        cx: circle.getAttribute('cx'),
        cy: circle.getAttribute('cy'),
      }));

      expect(circles.length).toBe(value);
      expect(coordinates).toEqual(expect.arrayContaining(expectedCoordinates));
      expect(element.querySelector('svg text')).toBeNull();
    },
  );

  it('should display a question mark when D6 value is below minimum', () => {
    const value = 0;
    const faces = 6;
    const fixture = TestBed.createComponent(DiceFace);
    fixture.componentRef.setInput('type', faces);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('svg text')?.textContent?.trim()).toBe('?');
    expect(element.querySelectorAll('svg circle').length).toBe(0);
  });

  it('should display a question mark when D6 value is above maximum', () => {
    const value = 7;
    const faces = 6;
    const fixture = TestBed.createComponent(DiceFace);
    fixture.componentRef.setInput('type', faces);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('svg text')?.textContent?.trim()).toBe('?');
    expect(element.querySelectorAll('svg circle').length).toBe(0);
  });
});
