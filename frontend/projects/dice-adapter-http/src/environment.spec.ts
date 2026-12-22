import { provideHttpClient, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

describe('Infrastructure HTTP isolée', () => {
  it('intercepte une requête sans serveur réel', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    let received: unknown;
    TestBed.inject(HttpClient)
      .get('/technical-probe')
      .subscribe((value: unknown) => {
        received = value;
      });
    const controller = TestBed.inject(HttpTestingController);
    controller.expectOne('/technical-probe').flush({ ready: true });
    expect(received).toEqual({ ready: true });
    controller.verify();
  });
});
