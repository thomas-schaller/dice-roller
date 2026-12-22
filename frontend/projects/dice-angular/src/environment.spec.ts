import { InjectionToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

describe('Infrastructure injection Angular', () => {
  it('permet une factory injectée dans TestBed', () => {
    const token = new InjectionToken<object>('technical-test');
    TestBed.configureTestingModule({ providers: [{ provide: token, useFactory: () => ({}) }] });
    expect(TestBed.inject(token)).toBe(TestBed.inject(token));
  });
});
