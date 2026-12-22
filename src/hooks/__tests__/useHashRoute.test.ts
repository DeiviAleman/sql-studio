import { describe, expect, it } from 'vitest';
import { buildHash, parseHash } from '../useHashRoute';

describe('useHashRoute helpers', () => {
  it('resuelve hashes vacíos, raíz y #/ruta hacia HomePage', () => {
    expect(parseHash('', 'ex-03')).toEqual({ page: 'ruta' });
    expect(parseHash('#', 'ex-03')).toEqual({ page: 'ruta' });
    expect(parseHash('#/', 'ex-03')).toEqual({ page: 'ruta' });
    expect(parseHash('#/ruta', 'ex-03')).toEqual({ page: 'ruta' });
  });

  it('resuelve rutas de teoría válidas y aplica fallback si falta o no existe el módulo', () => {
    expect(parseHash('#/teoria/mod-4-joins', 'ex-01')).toEqual({
      page: 'teoria',
      moduleId: 'mod-4-joins',
    });
    expect(parseHash('#/teoria', 'ex-05')).toEqual({
      page: 'teoria',
      moduleId: 'mod-2-where',
    });
    expect(parseHash('#/teoria/inexistente', 'ex-09')).toEqual({
      page: 'teoria',
      moduleId: 'mod-3-group-by',
    });
  });

  it('resuelve rutas de práctica válidas y aplica fallback al ejercicio actual', () => {
    expect(parseHash('#/practica/ex-12', 'ex-01')).toEqual({
      page: 'practica',
      exerciseId: 'ex-12',
    });
    expect(parseHash('#/practica', 'ex-07')).toEqual({
      page: 'practica',
      exerciseId: 'ex-07',
    });
    expect(parseHash('#/practica/ex-999', 'ex-04')).toEqual({
      page: 'practica',
      exerciseId: 'ex-04',
    });
  });

  it('resuelve rutas de esquema válidas y aplica fallback a productos', () => {
    expect(parseHash('#/esquema/clientes', 'ex-01')).toEqual({
      page: 'esquema',
      tableName: 'clientes',
    });
    expect(parseHash('#/esquema', 'ex-01')).toEqual({
      page: 'esquema',
      tableName: 'productos',
    });
    expect(parseHash('#/esquema/no_existe', 'ex-01')).toEqual({
      page: 'esquema',
      tableName: 'productos',
    });
  });

  it('vuelve a ruta ante cualquier sección desconocida', () => {
    expect(parseHash('#/desconocida/algo', 'ex-01')).toEqual({ page: 'ruta' });
  });

  it('buildHash construye hashes consistentes y reversibles con parseHash', () => {
    const routes = [
      { page: 'ruta' as const },
      { page: 'teoria' as const, moduleId: 'mod-6-ctes-window' },
      { page: 'practica' as const, exerciseId: 'ex-21' },
      { page: 'esquema' as const, tableName: 'detalle_pedidos' },
    ];

    for (const r of routes) {
      const hash = buildHash(r);
      expect(parseHash(hash, 'ex-01')).toEqual(r);
    }
  });
});
