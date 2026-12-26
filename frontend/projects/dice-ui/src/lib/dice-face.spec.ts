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

  describe.each(['pips', 'numeric'] as const)('invalid D6 values in %s mode', (mode) => {
    function render(value: number) {
      const fixture = TestBed.createComponent(DiceFace);
      fixture.componentRef.setInput('type', 6);
      fixture.componentRef.setInput('d6DisplayMode', mode);
      fixture.componentRef.setInput('value', value);
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      return { fixture, element };
    }

    it.each([0, 7, 2.5, NaN, Infinity, -Infinity])(
      'should display only a question mark for %s',
      (value) => {
        const { element } = render(value);

        expect(element.querySelector('svg text')?.textContent?.trim()).toBe('?');
        expect(element.querySelectorAll('svg circle')).toHaveLength(0);
      },
    );

    it('should remove the error style and restore the selected mode for a valid value', () => {
      const { fixture, element } = render(7);
      expect(element.querySelector('svg.dice-face-error')).not.toBeNull();

      fixture.componentRef.setInput('value', 4);
      fixture.detectChanges();

      expect(element.querySelector('svg.dice-face-error')).toBeNull();
      const text = element.querySelector('svg text');
      if (mode === 'numeric') {
        expect(text?.textContent?.trim()).toBe('4');
        expect(element.querySelectorAll('svg circle')).toHaveLength(0);
      } else {
        expect(text).toBeNull();
        expect(element.querySelectorAll('svg circle')).toHaveLength(4);
      }
    });
  });
});
