import { describe, expect, it } from 'vitest';
import { buildHash, parseHash } from '../useHashRoute';

describe('useHashRoute helpers (multi-BD)', () => {
  it('resuelve hashes vacíos, raíz y #/ruta hacia HomePage', () => {
    expect(parseHash('', 'ex-03', 'ecommerce')).toEqual({ page: 'ruta' });
    expect(parseHash('#', 'ex-03', 'ecommerce')).toEqual({ page: 'ruta' });
    expect(parseHash('#/', 'ex-03', 'ecommerce')).toEqual({ page: 'ruta' });
    expect(parseHash('#/ruta', 'ex-03', 'ecommerce')).toEqual({ page: 'ruta' });
  });

  it('resuelve rutas de teoría válidas y aplica fallback', () => {
    expect(parseHash('#/teoria/mod-8-entrevistas', 'ex-01', 'ecommerce')).toEqual({
      page: 'teoria',
      moduleId: 'mod-8-entrevistas',
    });
    expect(parseHash('#/teoria', 'streaming-ex-05', 'streaming')).toEqual({
      page: 'teoria',
      moduleId: 'mod-2-where',
    });
    expect(parseHash('#/teoria/inexistente', 'hospital-ex-09', 'hospital')).toEqual({
      page: 'teoria',
      moduleId: 'mod-3-group-by',
    });
  });

  it('resuelve rutas de práctica en las 3 bases de datos', () => {
    expect(parseHash('#/practica/ex-12', 'ex-01', 'ecommerce')).toEqual({
      page: 'practica',
      exerciseId: 'ex-12',
    });
    expect(parseHash('#/practica/streaming-ex-01', 'ex-01', 'ecommerce')).toEqual({
      page: 'practica',
      exerciseId: 'streaming-ex-01',
    });
    expect(parseHash('#/practica/hospital-ex-29', 'ex-01', 'ecommerce')).toEqual({
      page: 'practica',
      exerciseId: 'hospital-ex-29',
    });
    expect(parseHash('#/practica/ex-999', 'ex-04', 'ecommerce')).toEqual({
      page: 'practica',
      exerciseId: 'ex-04',
    });
  });

  it('resuelve rutas de esquema multi-BD y mantiene compatibilidad con formato anterior', () => {
    expect(parseHash('#/esquema/streaming/canciones', 'ex-01', 'ecommerce')).toEqual({
      page: 'esquema',
      datasetId: 'streaming',
      tableName: 'canciones',
    });
    expect(parseHash('#/esquema/hospital/tabla_mala', 'ex-01', 'ecommerce')).toEqual({
      page: 'esquema',
      datasetId: 'hospital',
      tableName: 'citas',
    });
    // Legacy format #/esquema/:tableName
    expect(parseHash('#/esquema/clientes', 'ex-01', 'ecommerce')).toEqual({
      page: 'esquema',
      datasetId: 'ecommerce',
      tableName: 'clientes',
    });
    expect(parseHash('#/esquema', 'ex-01', 'streaming')).toEqual({
      page: 'esquema',
      datasetId: 'streaming',
      tableName: 'canciones',
    });
  });

  it('buildHash es reversible con parseHash en todas las rutas', () => {
    const routes = [
      { page: 'ruta' as const },
      { page: 'teoria' as const, moduleId: 'mod-8-entrevistas' },
      { page: 'practica' as const, exerciseId: 'streaming-ex-29' },
      { page: 'esquema' as const, datasetId: 'hospital' as const, tableName: 'diagnosticos' },
    ];

    for (const r of routes) {
      const hash = buildHash(r);
      expect(parseHash(hash, 'ex-01', 'ecommerce')).toEqual(r);
    }
  });
});
