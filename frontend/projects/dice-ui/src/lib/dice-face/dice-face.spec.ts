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

describe('SVG dice', () => {
  function render(type: number, value?: number) {
    const fixture = TestBed.createComponent(DiceFace);
    fixture.componentRef.setInput('type', type);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const digits = () =>
      Array.from(host.querySelectorAll('text'), (node) => node.textContent?.trim());
    return { fixture, host, digits };
  }

  it.each([
    [4, 1, 4, '0 0 140 140', 'polygon', 1],
    [8, 1, 8, '-8 0 156 150', 'path', 4],
    [10, 0, 9, '0 0 140 165', 'path', 3],
    [12, 1, 12, '0 0 160 160', 'polygon', 6],
    [20, 1, 20, '0 0 160 160', 'path', 6],
    [100, 0, 99, '0 0 140 165', 'path', 3],
  ] as const)(
    'renders D%i geometry and validates its range',
    (type, min, max, box, shape, count) => {
      const { fixture, host, digits } = render(type);
      expect(host.querySelector('svg')?.getAttribute('viewBox')).toBe(box);
      expect(host.querySelectorAll(shape)).toHaveLength(count);
      expect(digits()).toEqual([String(type)]);
      for (const value of [min - 1, max + 1, 1.5, NaN, Infinity, -Infinity]) {
        fixture.componentRef.setInput('value', value);
        fixture.detectChanges();
        expect(digits()).toEqual(type === 100 ? ['?', '?'] : ['?']);
        expect(host.querySelector('.dice-face-error')).not.toBeNull();
      }
      for (const value of [min, max]) {
        fixture.componentRef.setInput('value', value);
        fixture.detectChanges();
        expect(host.querySelector('.dice-face-error')).toBeNull();
        expect(host.querySelector('circle')).toBeNull();
        if (type !== 100) expect(digits()[0]).toBe(String(value));
      }
    },
  );

  it.each([
    [1, 3, 2],
    [2, 4, 1],
    [3, 1, 4],
    [4, 2, 3],
  ])('places D4 result %i above its secondary digits', (top, right, left) => {
    const { host, digits } = render(4, top);
    expect(digits()).toEqual([top, top, right, left].map(String));
    expect(host.getAttribute('aria-label')).toBe('Dé à 4 faces : ' + top);
  });

  it.each([
    [0, '00', '0'],
    [3, '00', '3'],
    [10, '10', '0'],
    [42, '40', '2'],
    [99, '90', '9'],
  ] as const)('splits percentile %i into two D10s', (value, tens, units) => {
    const { host, digits } = render(100, value);
    expect(host.querySelectorAll('svg')).toHaveLength(2);
    expect(digits()).toEqual([tens, units]);
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Dé à 100 faces : ' + value);
    expect(host.querySelector('[role]')).toBeNull();
  });

  it('uses a single die for the D100 type and two dice for its result', () => {
    const { fixture, host, digits } = render(100);
    expect(host.querySelectorAll('svg')).toHaveLength(1);
    expect(digits()).toEqual(['100']);
    expect(host.classList.contains('percentile')).toBe(false);

    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    expect(host.querySelectorAll('svg')).toHaveLength(2);
    expect(digits()).toEqual(['00', '0']);
    expect(host.classList.contains('percentile')).toBe(true);
  });

  it('distinguishes a missing D10 value from zero and restores the missing value', () => {
    const { fixture, host, digits } = render(10);
    expect(digits()).toEqual(['10']);
    expect(host.getAttribute('aria-label')).toBe('Dé à 10 faces');

    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    expect(digits()).toEqual(['0']);
    expect(host.getAttribute('aria-label')).toBe('Dé à 10 faces : 0');

    fixture.componentRef.setInput('value', undefined);
    fixture.detectChanges();
    expect(digits()).toEqual(['10']);
    expect(host.getAttribute('aria-label')).toBe('Dé à 10 faces');
  });

  it('revalidates the current value when the die type changes', () => {
    const { fixture, host, digits } = render(8, 8);
    expect(digits()).toEqual(['8']);

    fixture.componentRef.setInput('type', 6);
    fixture.detectChanges();
    expect(digits()).toEqual(['?']);
    expect(host.getAttribute('aria-label')).toBe('Dé à 6 faces : valeur invalide');

    fixture.componentRef.setInput('type', 10);
    fixture.detectChanges();
    expect(digits()).toEqual(['8']);
    expect(host.querySelector('.dice-face-error')).toBeNull();
  });

  it('restores accessibility when decorative mode is disabled', () => {
    const { fixture, host } = render(100, 0);
    fixture.componentRef.setInput('language', 'en');
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    expect(host.getAttribute('aria-hidden')).toBe('true');

    fixture.componentRef.setInput('decorative', false);
    fixture.detectChanges();
    expect(host.hasAttribute('aria-hidden')).toBe(false);
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Percentile die: 0');
  });

  it('updates the accessible name and hides decorative dice independently', () => {
    const { fixture, host } = render(8);
    const other = render(6, 2);
    expect(host.getAttribute('aria-label')).toBe('Dé à 8 faces');
    fixture.componentRef.setInput('language', 'en');
    fixture.componentRef.setInput('value', 9);
    fixture.detectChanges();
    expect(host.getAttribute('aria-label')).toBe('Eight-sided die: invalid value');
    fixture.componentRef.setInput('type', 100);
    fixture.detectChanges();
    expect(host.getAttribute('aria-label')).toBe('Percentile die: 9');
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.hasAttribute('aria-label')).toBe(false);
    expect(host.hasAttribute('role')).toBe(false);
    expect(other.host.getAttribute('aria-label')).toBe('Dé à 6 faces : 2');
  });
});
