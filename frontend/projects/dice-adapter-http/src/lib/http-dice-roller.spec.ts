import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpDiceRollerAdapter, normalizeBaseUrl } from './http-dice-roller';
const request = { groups: [{ faces: 6 as const, quantity: 1, modifier: 0 }] };
const result = { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 4 };
let http: HttpTestingController;
let adapter: HttpDiceRollerAdapter;
beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  http = TestBed.inject(HttpTestingController);
  adapter = new HttpDiceRollerAdapter(TestBed.inject(HttpClient), '/api/v1/', 100);
});
afterEach(() => {
  http.verify();
  vi.useRealTimers();
});
describe('Adaptateur HTTP', () => {
  it('poste le DTO une seule fois et copie la réponse', async () => {
    const operation = adapter.roll(request, new AbortController().signal);
    const pending = http.expectOne('/api/v1/rolls');
    expect(pending.request.method).toBe('POST');
    expect(pending.request.body).toEqual(request);
    pending.flush(result);
    const received = await operation;
    expect(received).toEqual(result);
    expect(Object.isFrozen(received.groups[0]?.values)).toBe(true);
  });
  it.each([
    [10, [0, 9], 9],
    [100, [0, 99], 99],
    [10, [0], 0],
    [100, [0], 0],
  ] as const)('restitue les valeurs du D%i : %j (total %i)', async (faces, values, total) => {
    const request = { groups: [{ faces, quantity: values.length, modifier: 0 }] };
    const expected = { groups: [{ faces, values, modifier: 0, total }], total };
    const operation = adapter.roll(request, new AbortController().signal);
    const pending = http.expectOne('/api/v1/rolls');
    expect(pending.request.body).toEqual(request);
    pending.flush(expected);
    await expect(operation).resolves.toEqual(expected);
  });
  it.each([
    [10, 10],
    [100, 100],
  ] as const)('refuse le D%i de valeur %i', async (faces, value) => {
    const operation = adapter.roll(
      { groups: [{ faces, quantity: 1, modifier: 0 }] },
      new AbortController().signal,
    );
    const rejected = expect(operation).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    http.expectOne('/api/v1/rolls').flush({
      groups: [{ faces, values: [value], modifier: 0, total: value }],
      total: value,
    });
    await rejected;
  });
  it('annule la souscription HTTP', async () => {
    const controller = new AbortController();
    const operation = adapter.roll(request, controller.signal);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'CANCELLED' });
    const pending = http.expectOne('/api/v1/rolls');
    controller.abort();
    await rejected;
    expect(pending.cancelled).toBe(true);
  });
  it('ne démarre pas une requête déjà annulée', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(adapter.roll(request, controller.signal)).rejects.toMatchObject({
      code: 'CANCELLED',
    });
    http.expectNone('/api/v1/rolls');
  });
  it('normalise le statut serveur sans analyser detail et sans retry', async () => {
    const operation = adapter.roll(request, new AbortController().signal);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'SERVER_ERROR' });
    http
      .expectOne('/api/v1/rolls')
      .flush({ detail: 'anything' }, { status: 503, statusText: 'Unavailable' });
    await rejected;
    http.expectNone('/api/v1/rolls');
  });
  it('refuse une réponse qui ne respecte pas le contrat', async () => {
    const operation = adapter.roll(request, new AbortController().signal);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    http.expectOne('/api/v1/rolls').flush({ nope: true });
    await rejected;
  });
  it('abandonne une requête trop longue', async () => {
    vi.useFakeTimers();
    const operation = adapter.roll(request, new AbortController().signal);
    const rejected = expect(operation).rejects.toMatchObject({ code: 'TIMEOUT' });
    const pending = http.expectOne('/api/v1/rolls');
    await vi.advanceTimersByTimeAsync(100);
    await rejected;
    expect(pending.cancelled).toBe(true);
  });
  it.each([
    '',
    'api/v1',
    '//example.org/api',
    'ftp://example.org',
    '/api?x=1',
    '/api#x',
    'https://user:pass@example.org',
    '/api?',
    '/api#',
    '/\\example.org',
  ])('refuse une URL de base invalide : %s', (url) => {
    expect(() => normalizeBaseUrl(url)).toThrow();
  });
});
