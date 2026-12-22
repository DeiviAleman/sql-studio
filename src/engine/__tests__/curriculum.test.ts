import { describe, expect, it } from 'vitest';
import {
  ALL_EXERCISES,
  MODULES,
  getExerciseById,
  getExercisesForDataset,
  getTheorySectionsForModuleAndDataset,
} from '../../data/curriculum';
import { DATASETS } from '../../data/datasets';
import { previewTable, runQuery, stripSqlCommentsAndStrings } from '../sqlEngine';
import { evaluateExercise } from '../validator';

describe('Bases de datos multi-escenario (100 filas exactas por tabla)', () => {
  it('registra exactamente 3 bases de datos', () => {
    expect(DATASETS.map((d) => d.id)).toEqual([
      'ecommerce',
      'streaming',
      'hospital',
    ]);
  });

  for (const ds of DATASETS) {
    describe(`Dataset: ${ds.name} (${ds.id})`, () => {
      for (const table of ds.schemaMeta) {
        it(`la tabla "${table.name}" contiene exactamente 100 filas`, async () => {
          const res = await runQuery(
            `SELECT COUNT(*) AS total FROM "${table.name}";`,
            ds.id
          );
          expect(res.rows.length).toBe(1);
          expect(Number(res.rows[0][0])).toBe(100);
        });
      }

      it(`permite previsualizar "${ds.defaultTable}" y rechaza tablas inválidas`, async () => {
        const preview = await previewTable(ds.defaultTable, 10, ds.id);
        expect(preview.rows.length).toBe(10);
        await expect(
          previewTable('tabla_inexistente', 5, ds.id)
        ).rejects.toThrow();
      });

      it('contiene 34 ejercicios (4 por módulos 1–7 y 6 en módulo 8)', () => {
        const items = getExercisesForDataset(ds.id);
        expect(items.length).toBe(34);
      });
    });
  }

  it('mantiene coherencia exacta en E-commerce entre pedidos.total y detalle_pedidos (no cancelados)', async () => {
    const res = await runQuery(
      `
      SELECT p.id, p.total, ROUND(SUM(dp.cantidad * dp.precio_unitario), 2) AS calculado
      FROM pedidos p
      INNER JOIN detalle_pedidos dp ON p.id = dp.pedido_id
      GROUP BY p.id, p.total
      HAVING ABS(p.total - ROUND(SUM(dp.cantidad * dp.precio_unitario), 2)) > 0.001;
    `,
      'ecommerce'
    );
    expect(res.rows).toEqual([]);
  });

  it('mantiene coherencia en E-commerce entre detalle_pedidos.precio_unitario y productos.precio', async () => {
    const res = await runQuery(
      `
      SELECT dp.id, dp.precio_unitario, pr.precio
      FROM detalle_pedidos dp
      INNER JOIN productos pr ON dp.producto_id = pr.id
      WHERE ABS(dp.precio_unitario - pr.precio) > 0.001;
    `,
      'ecommerce'
    );
    expect(res.rows).toEqual([]);
  });
});

describe('Currículo completo (8 módulos × 3 BDs = 102 ejercicios)', () => {
  it('contiene exactamente 8 módulos y 102 ejercicios con IDs únicos', () => {
    expect(MODULES.length).toBe(8);
    expect(ALL_EXERCISES.length).toBe(102);
    const ids = new Set(ALL_EXERCISES.map((ex) => ex.id));
    expect(ids.size).toBe(102);
  });

  for (const exercise of ALL_EXERCISES) {
    it(`valida correctamente [${exercise.datasetId}] ${exercise.id} (${exercise.title})`, async () => {
      const result = await evaluateExercise(exercise, exercise.solutionSql);
      if (!result.passed) {
        console.error(`Fallo en ${exercise.id}:`, result);
      }
      expect(result.passed).toBe(true);
      expect(result.userResult?.rows.length).toBeGreaterThanOrEqual(1);
    });

    it(`rechaza de forma limpia el starterSql de ${exercise.id}`, async () => {
      const result = await evaluateExercise(exercise, exercise.starterSql);
      expect(result.passed).toBe(false);
    });
  }

  for (const ds of DATASETS) {
    for (const mod of MODULES) {
      const sections = getTheorySectionsForModuleAndDataset(mod.id, ds.id);
      for (const section of sections) {
        for (const example of section.examples) {
          it(`ejecuta ejemplo de teoría [${ds.id}]: "${example.label}"`, async () => {
            const res = await runQuery(example.sql, ds.id);
            expect(res.columns.length).toBeGreaterThan(0);
            expect(res.rows.length).toBeGreaterThan(0);
          });
        }
      }
    }
  }
});

describe('Casos borde del validador SQL', () => {
  it('stripSqlCommentsAndStrings elimina comentarios y literales', () => {
    const stripped = stripSqlCommentsAndStrings(
      "-- WITH fake\n/* OVER fake */\nSELECT 'WITH OVER' AS txt FROM clientes;"
    );
    expect(stripped).not.toMatch(/\bWITH\b/i);
    expect(stripped).not.toMatch(/\bOVER\b/i);
  });

  it('detecta orden incorrecto cuando orderMatters es true', async () => {
    const ex2 = getExerciseById('ex-02')!;
    const reversed = `
      SELECT DISTINCT pais
      FROM clientes
      ORDER BY pais DESC;
    `;
    const result = await evaluateExercise(ex2, reversed);
    expect(result.passed).toBe(false);
    expect(result.message).toMatch(/orden/i);
  });

  it('acepta cualquier orden cuando orderMatters es false', async () => {
    const ex9 = getExerciseById('ex-09')!;
    const result = await evaluateExercise(ex9, ex9.solutionSql);
    expect(result.passed).toBe(true);
  });

  it('exige palabra clave WITH en ejercicio de CTE incluso si los datos coinciden', async () => {
    const ex21 = getExerciseById('ex-21')!;
    const withoutCte = `
      SELECT
        c.nombre,
        COUNT(*) AS num_pedidos,
        ROUND(SUM(p.total), 2) AS gasto_total
      FROM pedidos p
      INNER JOIN clientes c ON p.cliente_id = c.id
      WHERE p.estado != 'cancelado'
      GROUP BY c.id, c.nombre
      HAVING ROUND(SUM(p.total), 2) > 1000
      ORDER BY gasto_total DESC, c.nombre ASC;
    `;
    const result = await evaluateExercise(ex21, withoutCte);
    expect(result.passed).toBe(false);
    expect(result.message).toMatch(/WITH/i);
  });

  it('exige LAG() en el ejercicio de crecimiento mensual (ex-30)', async () => {
    const ex30 = getExerciseById('ex-30')!;
    const withoutLag = `
      WITH ventas_mensuales AS (
        SELECT
          strftime('%Y-%m', fecha) AS mes,
          ROUND(SUM(total), 2) AS ventas_mes
        FROM pedidos
        WHERE estado != 'cancelado'
        GROUP BY strftime('%Y-%m', fecha)
      )
      SELECT
        v1.mes,
        v1.ventas_mes,
        v2.ventas_mes AS ventas_mes_anterior,
        ROUND((v1.ventas_mes - v2.ventas_mes) * 100.0 / v2.ventas_mes, 2) AS variacion_pct
      FROM ventas_mensuales v1
      LEFT JOIN ventas_mensuales v2
        ON strftime('%Y-%m', date(v1.mes || '-01', '-1 month')) = v2.mes
      ORDER BY v1.mes ASC;
    `;
    const result = await evaluateExercise(ex30, withoutLag);
    expect(result.passed).toBe(false);
    expect(result.message).toMatch(/LAG/i);
  });

  it('detecta mutación DML incorrecta (WHERE faltante en UPDATE)', async () => {
    const ex26 = getExerciseById('ex-26')!;
    const badUpdate = `
      UPDATE productos
      SET precio = ROUND(precio * 0.9, 2);
    `;
    const result = await evaluateExercise(ex26, badUpdate);
    expect(result.passed).toBe(false);
  });

  it('detecta mutación DML incorrecta (DELETE de otra condición)', async () => {
    const ex28 = getExerciseById('ex-28')!;
    const badDelete = `
      DELETE FROM resenas
      WHERE calificacion = 2;
    `;
    const result = await evaluateExercise(ex28, badDelete);
    expect(result.passed).toBe(false);
  });

  it('devuelve error legible en consultas con sintaxis inválida', async () => {
    const ex1 = getExerciseById('ex-01')!;
    const result = await evaluateExercise(ex1, 'SELEC * FORM clientes;');
    expect(result.passed).toBe(false);
    expect(result.error).toBeDefined();
  });
});
