import {
  createFreshDatabase,
  hasExecutableSql,
  stripSqlCommentsAndStrings,
} from './sqlEngine';
import type {
  Exercise,
  QueryResult,
  SqlCell,
  ValidationResult,
} from '../types/curriculum';

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function normalizeCell(val: SqlCell | undefined): string {
  if (val === null || val === undefined) {
    return '<<NULL>>';
  }
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) {
      return String(val);
    }
    const rounded = Number(val.toFixed(4));
    return `N:${Object.is(rounded, -0) ? 0 : rounded}`;
  }
  if (val instanceof Uint8Array) {
    return `B:${Array.from(val).join(',')}`;
  }
  return `S:${String(val).trim()}`;
}

function serializeRow(row: SqlCell[]): string {
  return JSON.stringify(row.map(normalizeCell));
}

function compareRows(
  userRows: SqlCell[][],
  expectedRows: SqlCell[][],
  orderMatters: boolean
): { exactMatch: boolean; unorderedMatch: boolean } {
  if (userRows.length !== expectedRows.length) {
    return { exactMatch: false, unorderedMatch: false };
  }

  const userSerialized = userRows.map(serializeRow);
  const expectedSerialized = expectedRows.map(serializeRow);

  const exactMatch = userSerialized.every(
    (row, idx) => row === expectedSerialized[idx]
  );
  if (exactMatch) {
    return { exactMatch: true, unorderedMatch: true };
  }

  if (!orderMatters) {
    const userSorted = [...userSerialized].sort();
    const expectedSorted = [...expectedSerialized].sort();
    const unorderedMatch = userSorted.every(
      (row, idx) => row === expectedSorted[idx]
    );
    return { exactMatch: false, unorderedMatch };
  }

  const userSorted = [...userSerialized].sort();
  const expectedSorted = [...expectedSerialized].sort();
  const unorderedMatch = userSorted.every(
    (row, idx) => row === expectedSorted[idx]
  );

  return { exactMatch: false, unorderedMatch };
}

function checkRequiredPatterns(
  exercise: Exercise,
  userSql: string
): string | null {
  if (!exercise.requiredPatterns || exercise.requiredPatterns.length === 0) {
    return null;
  }

  const stripped = stripSqlCommentsAndStrings(userSql);
  for (const req of exercise.requiredPatterns) {
    const regex = new RegExp(req.pattern, 'i');
    if (!regex.test(stripped)) {
      return `El resultado es correcto, pero este ejercicio requiere usar: ${req.label}.`;
    }
  }
  return null;
}

function formatSqlError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/no such table/i.test(raw)) {
    return `${raw} (Revisa el nombre de la tabla en la sección "Esquema BD").`;
  }
  if (/no such column/i.test(raw)) {
    return `${raw} (Revisa los nombres de columnas en la sección "Esquema BD").`;
  }
  if (/UNIQUE constraint failed/i.test(raw)) {
    return `${raw} (Intentaste insertar un valor duplicado en una columna única).`;
  }
  return raw;
}

function extractLastResult(
  sets: { columns: string[]; values: SqlCell[][] }[],
  executionMs: number,
  rowsModified?: number
): QueryResult {
  if (sets.length === 0) {
    return {
      columns: [],
      rows: [],
      executionMs,
      rowsModified,
    };
  }
  const last = sets[sets.length - 1];
  return {
    columns: last.columns,
    rows: last.values,
    executionMs,
    rowsModified,
  };
}

export async function evaluateExercise(
  exercise: Exercise,
  userSql: string
): Promise<ValidationResult> {
  if (!hasExecutableSql(userSql)) {
    return {
      passed: false,
      message: 'Escribe una consulta SQL antes de comprobar tu solución.',
    };
  }

  const userDb = await createFreshDatabase(exercise.datasetId);
  const expectedDb = await createFreshDatabase(exercise.datasetId);

  try {
    let userResult: QueryResult;
    let expectedResult: QueryResult;

    if (exercise.kind === 'select') {
      try {
        const start = nowMs();
        const userSets = userDb.exec(userSql);
        const rowsModified = userDb.getRowsModified();
        const elapsed = Math.max(0, Number((nowMs() - start).toFixed(2)));
        userResult = extractLastResult(userSets, elapsed, rowsModified);
      } catch (err) {
        const msg = formatSqlError(err);
        return {
          passed: false,
          message: 'Error de sintaxis o ejecución en SQLite.',
          error: msg,
        };
      }

      const expectedSets = expectedDb.exec(exercise.solutionSql);
      expectedResult = extractLastResult(expectedSets, 0);
    } else {
      const verifyQuery = exercise.verifyQuery;
      if (!verifyQuery) {
        return {
          passed: false,
          message: 'Error interno: este ejercicio DML no tiene consulta de verificación.',
        };
      }

      let rowsModified = 0;
      let elapsed = 0;
      try {
        const start = nowMs();
        userDb.run(userSql);
        rowsModified = userDb.getRowsModified();
        elapsed = Math.max(0, Number((nowMs() - start).toFixed(2)));
      } catch (err) {
        const msg = formatSqlError(err);
        return {
          passed: false,
          message: 'Error al ejecutar tu sentencia DML en SQLite.',
          error: msg,
        };
      }

      const userVerifySets = userDb.exec(verifyQuery);
      userResult = extractLastResult(userVerifySets, elapsed, rowsModified);

      expectedDb.run(exercise.solutionSql);
      const expectedVerifySets = expectedDb.exec(verifyQuery);
      expectedResult = extractLastResult(expectedVerifySets, 0);
    }

    if (exercise.kind === 'select' && userResult.columns.length === 0) {
      return {
        passed: false,
        message: 'Tu consulta no devolvió ninguna tabla de resultados. Asegúrate de escribir una sentencia SELECT.',
        userResult,
        expectedResult,
      };
    }

    if (userResult.columns.length !== expectedResult.columns.length) {
      return {
        passed: false,
        message: `Número de columnas incorrecto: tu consulta devolvió ${userResult.columns.length}, pero se esperaban ${expectedResult.columns.length} (${expectedResult.columns.join(', ')}).`,
        userResult,
        expectedResult,
      };
    }

    if (exercise.checkColumnNames) {
      const userCols = userResult.columns.map((c) => c.trim().toLowerCase());
      const expectedCols = expectedResult.columns.map((c) =>
        c.trim().toLowerCase()
      );
      const mismatchIdx = userCols.findIndex((c, i) => c !== expectedCols[i]);
      if (mismatchIdx !== -1) {
        return {
          passed: false,
          message: `Revisa los nombres o el orden de las columnas/alias. Se esperaba "${expectedResult.columns[mismatchIdx]}" en la posición ${mismatchIdx + 1}, pero se obtuvo "${userResult.columns[mismatchIdx]}".`,
          userResult,
          expectedResult,
        };
      }
    }

    if (userResult.rows.length !== expectedResult.rows.length) {
      return {
        passed: false,
        message: `Número de filas incorrecto: se obtuvieron ${userResult.rows.length}, pero se esperaban ${expectedResult.rows.length}. Revisa tus filtros o agrupaciones.`,
        userResult,
        expectedResult,
      };
    }

    const orderMatters = Boolean(exercise.orderMatters);
    const { exactMatch, unorderedMatch } = compareRows(
      userResult.rows,
      expectedResult.rows,
      orderMatters
    );

    if (orderMatters && !exactMatch && unorderedMatch) {
      return {
        passed: false,
        message:
          'Los datos coinciden, pero el orden de las filas no es el solicitado (revisa ORDER BY).',
        userResult,
        expectedResult,
      };
    }

    if (!unorderedMatch) {
      return {
        passed: false,
        message:
          'Los datos devueltos no coinciden con el resultado esperado. Compara con la pestaña "Resultado esperado".',
        userResult,
        expectedResult,
      };
    }

    const patternError = checkRequiredPatterns(exercise, userSql);
    if (patternError) {
      return {
        passed: false,
        message: patternError,
        userResult,
        expectedResult,
      };
    }

    return {
      passed: true,
      message:
        exercise.kind === 'dml'
          ? '¡Excelente! La base de datos quedó actualizada exactamente como se pidió.'
          : '¡Correcto! Tu consulta devuelve exactamente el resultado esperado.',
      userResult,
      expectedResult,
    };
  } finally {
    userDb.close();
    expectedDb.close();
  }
}
