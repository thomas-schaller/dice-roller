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

    const circles = element.querySelectorAll('svg circle');

    const coordinates = Array.from(circles, (circle) => ({
      cx: circle.getAttribute('cx'),
      cy: circle.getAttribute('cy'),
    }));

    expect(circles.length).toBe(2);

    expect(coordinates).toEqual(
      expect.arrayContaining([
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
      ]),
    );

    expect(element.querySelector('svg text')).toBeNull();
  });

  it('should display three diagonal pips in default mode', () => {
    const faces = 6;
    const value = 3;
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

    expect(circles.length).toBe(3);

    expect(coordinates).toEqual(
      expect.arrayContaining([
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '70', cy: '70' },
      ]),
    );

    expect(element.querySelector('svg text')).toBeNull();
  });

  it('should display four corner pips in default mode', () => {
    const faces = 6;
    const value = 4;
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

    expect(circles.length).toBe(4);

    expect(coordinates).toEqual(
      expect.arrayContaining([
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
      ]),
    );
  });

  it('should display five pips in default mode', () => {
    const faces = 6;
    const value = 5;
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

    expect(circles.length).toBe(5);

    expect(coordinates).toEqual(
      expect.arrayContaining([
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
        { cx: '70', cy: '70' },
      ]),
    );
  });
  it('should display six pips in default mode', () => {
    const faces = 6;
    const value = 6;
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

    expect(circles.length).toBe(6);

    expect(coordinates).toEqual(
      expect.arrayContaining([
        { cx: '38', cy: '38' },
        { cx: '102', cy: '102' },
        { cx: '102', cy: '38' },
        { cx: '38', cy: '102' },
        { cx: '38', cy: '70' },
        { cx: '102', cy: '70' },
      ]),
    );
  });
});
