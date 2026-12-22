import { describe, expect, it } from 'vitest';

describe('Environnement des bibliothèques pures', () => {
  it('exécute les tests sans DOM ni TestBed', () => {
    expect('document' in globalThis).toBe(false);
    expect('window' in globalThis).toBe(false);
  });
});
