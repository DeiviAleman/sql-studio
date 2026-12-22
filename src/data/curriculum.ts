import type {
  DatasetId,
  Exercise,
  ModuleDefinition,
  TheorySection,
} from '../types/curriculum';
import {
  DATASET_CONTENTS,
  DEFAULT_DATASET_ID,
  getDatasetContent,
} from './datasets';

export const MODULES: ModuleDefinition[] = [
  {
    id: 'mod-1-select',
    number: 1,
    title: 'Fundamentos de SELECT',
    shortTitle: 'Fundamentos SELECT',
    difficulty: 'basico',
    summary:
      'Aprende a consultar columnas, usar alias legibles, eliminar duplicados, ordenar resultados y calcular expresiones.',
    theory: [
      {
        title: '¿Qué es SELECT y cómo proyectar columnas?',
        paragraphs: [
          'La sentencia SELECT es el punto de partida para leer datos en SQL. En lugar de pedir siempre todas las columnas con *, conviene listar explícitamente solo las que necesitas para que tus consultas sean más claras y eficientes.',
          'Con la palabra clave AS puedes renombrar una columna o una expresión calculada en la tabla de resultados (alias).',
        ],
        syntaxNote:
          'SELECT columna_1, columna_2 AS alias\nFROM nombre_tabla;',
      },
      {
        title: 'DISTINCT, ORDER BY y LIMIT',
        paragraphs: [
          'DISTINCT elimina filas repetidas en el resultado. ORDER BY ordena las filas de forma ascendente (ASC, por defecto) o descendente (DESC).',
          'LIMIT restringe cuántas filas devuelve la consulta, muy útil para obtener rankings o muestras rápidas (por ejemplo, el Top 5).',
        ],
        syntaxNote:
          'SELECT DISTINCT columna\nFROM tabla\nORDER BY columna DESC\nLIMIT 5;',
      },
    ],
  },
  {
    id: 'mod-2-where',
    number: 2,
    title: 'Filtrado con WHERE',
    shortTitle: 'Filtrado WHERE',
    difficulty: 'basico',
    summary:
      'Filtra filas usando comparadores, rangos BETWEEN, listas IN, patrones de texto LIKE y manejo de valores nulos con IS NULL.',
    theory: [
      {
        title: 'Operadores lógicos y rangos',
        paragraphs: [
          'WHERE permite conservar únicamente las filas que cumplen una condición. Puedes combinar condiciones con AND (todas deben cumplirse) y OR (basta con que una se cumpla).',
          'BETWEEN incluye ambos extremos (equivale a >= y <=). IN permite comprobar si un valor está dentro de una lista de opciones.',
        ],
        syntaxNote:
          "SELECT columna_a, columna_b\nFROM tabla\nWHERE valor BETWEEN 50 AND 200\n  AND categoria IN ('A', 'B');",
      },
      {
        title: 'Patrones con LIKE y valores NULL',
        paragraphs: [
          'LIKE busca patrones en texto: % representa cero o más caracteres, y _ representa exactamente un carácter. En SQLite, LIKE no distingue mayúsculas/minúsculas para caracteres ASCII.',
          'NULL significa "valor ausente o desconocido". Nunca compares con = NULL; usa siempre IS NULL o IS NOT NULL.',
        ],
        syntaxNote:
          "SELECT nombre, email\nFROM tabla\nWHERE telefono IS NULL\n  AND email LIKE '%@correo.es';",
      },
    ],
  },
  {
    id: 'mod-3-group-by',
    number: 3,
    title: 'Agregaciones, GROUP BY y HAVING',
    shortTitle: 'GROUP BY y HAVING',
    difficulty: 'intermedio',
    summary:
      'Resume grandes volúmenes de datos con COUNT, SUM, AVG, MIN y MAX, agrupa por categoría y filtra grupos con HAVING.',
    theory: [
      {
        title: 'Funciones de agregación y GROUP BY',
        paragraphs: [
          'Las funciones COUNT(), SUM(), AVG(), MIN() y MAX() colapsan varias filas en un único resumen numérico. Si las combinas con columnas normales, debes incluir esas columnas en GROUP BY.',
          'Recuerda que COUNT(*) cuenta todas las filas, mientras que COUNT(columna) ignora los valores NULL.',
        ],
        syntaxNote:
          'SELECT grupo, COUNT(*) AS total, ROUND(AVG(valor), 2) AS promedio\nFROM tabla\nGROUP BY grupo;',
      },
      {
        title: 'Diferencia entre WHERE y HAVING',
        paragraphs: [
          'WHERE filtra filas individuales ANTES de agrupar. HAVING filtra grupos completos DESPUÉS de aplicar GROUP BY y calcular las agregaciones.',
          'Por ejemplo, para saber qué usuarios o clientes tienen más de 1 registro, agrupa con GROUP BY y filtra con HAVING COUNT(*) > 1.',
        ],
        syntaxNote:
          'SELECT entidad_id, COUNT(*) AS total\nFROM tabla\nGROUP BY entidad_id\nHAVING COUNT(*) > 1;',
      },
    ],
  },
  {
    id: 'mod-4-joins',
    number: 4,
    title: 'Combinación de Tablas (JOIN)',
    shortTitle: 'JOINs entre tablas',
    difficulty: 'intermedio',
    summary:
      'Relaciona múltiples tablas mediante INNER JOIN, detecta ausencias con LEFT JOIN y navega jerarquías con Self-Join.',
    theory: [
      {
        title: 'INNER JOIN y alias de tabla',
        paragraphs: [
          'En una base de datos normalizada los datos están repartidos en varias tablas relacionadas por llaves primarias (PK) y foráneas (FK). INNER JOIN combina filas que coinciden en ambas tablas.',
          'Usa alias cortos para escribir consultas limpias y evitar ambigüedades cuando dos tablas tienen columnas con el mismo nombre (por ejemplo, id o nombre).',
        ],
        syntaxNote:
          'SELECT a.nombre, b.nombre AS relacionado\nFROM tabla_a a\nINNER JOIN tabla_b b ON a.ref_id = b.id;',
      },
      {
        title: 'LEFT JOIN y Self-Join',
        paragraphs: [
          'LEFT JOIN devuelve TODAS las filas de la tabla izquierda, aunque no tengan coincidencia en la derecha (en cuyo caso sus columnas aparecen como NULL). Es ideal para encontrar registros sin actividad usando WHERE derecha.id IS NULL.',
          'Un Self-Join une una tabla consigo misma usando dos alias distintos; es la técnica clásica para leer jerarquías como empleado → jefe, artista → mentor o médico → jefe.',
        ],
        syntaxNote:
          'SELECT e.nombre, j.nombre AS superior\nFROM personas e\nLEFT JOIN personas j ON e.jefe_id = j.id;',
      },
    ],
  },
  {
    id: 'mod-5-subqueries-case',
    number: 5,
    title: 'Subconsultas, CASE y Funciones',
    shortTitle: 'Subconsultas y CASE',
    difficulty: 'intermedio',
    summary:
      'Resuelve preguntas en dos pasos con subconsultas, clasifica datos con CASE WHEN, reemplaza nulos con COALESCE y extrae fechas con strftime.',
    theory: [
      {
        title: 'Subconsultas escalares y de lista',
        paragraphs: [
          'Una subconsulta es una sentencia SELECT anidada dentro de otra consulta. Una subconsulta escalar devuelve un solo valor (útil tras > o =, por ejemplo un promedio).',
          'Una subconsulta con IN / NOT IN o EXISTS / NOT EXISTS permite filtrar filas comprobando si pertenecen o no a otro conjunto de resultados.',
        ],
        syntaxNote:
          'SELECT nombre, valor\nFROM tabla\nWHERE valor > (SELECT AVG(valor) FROM tabla);',
      },
      {
        title: 'CASE WHEN, COALESCE y strftime',
        paragraphs: [
          'CASE WHEN ... THEN ... ELSE ... END actúa como un if/else dentro de SQL para crear etiquetas o categorías calculadas.',
          "COALESCE(col, valor_por_defecto) reemplaza NULL por un texto o número legible. En SQLite, strftime('%Y-%m', fecha) extrae año y mes de una fecha ISO (YYYY-MM-DD).",
        ],
        syntaxNote:
          "SELECT nombre,\n  COALESCE(telefono, 'Sin teléfono') AS contacto,\n  strftime('%Y', fecha_registro) AS anio\nFROM tabla;",
      },
    ],
  },
  {
    id: 'mod-6-ctes-window',
    number: 6,
    title: 'CTEs y Funciones de Ventana',
    shortTitle: 'CTEs y Window Functions',
    difficulty: 'avanzado',
    summary:
      'Estructura consultas complejas en pasos legibles con WITH (CTE) y realiza rankings o acumulados sin perder filas usando OVER().',
    theory: [
      {
        title: 'Expresiones de tabla común (CTE / WITH)',
        paragraphs: [
          'Una CTE (Common Table Expression) define un resultado temporal con nombre antes de tu SELECT principal usando WITH nombre AS (...).',
          'Hace que las consultas analíticas de varios pasos sean mucho más fáciles de leer, depurar y reutilizar que las subconsultas profundamente anidadas.',
        ],
        syntaxNote:
          'WITH resumen AS (\n  SELECT entidad_id, SUM(valor) AS total\n  FROM tabla\n  GROUP BY entidad_id\n)\nSELECT * FROM resumen WHERE total > 500;',
      },
      {
        title: 'Funciones de ventana: OVER, PARTITION BY',
        paragraphs: [
          'A diferencia de GROUP BY (que colapsa filas), las funciones de ventana añaden un cálculo relacionado conservando cada fila individual.',
          'ROW_NUMBER() asigna una posición única dentro de cada partición. SUM(...) OVER (ORDER BY ...) calcula sumas acumuladas (running totals).',
        ],
        syntaxNote:
          'SELECT grupo, nombre, valor,\n  ROW_NUMBER() OVER (\n    PARTITION BY grupo\n    ORDER BY valor DESC\n  ) AS posicion\nFROM tabla;',
      },
    ],
  },
  {
    id: 'mod-7-dml',
    number: 7,
    title: 'Manipulación de Datos (DML)',
    shortTitle: 'INSERT, UPDATE, DELETE',
    difficulty: 'avanzado',
    summary:
      'Modifica el contenido de las tablas de forma segura: inserta nuevos registros, actualiza valores o estados y elimina filas obsoletas.',
    theory: [
      {
        title: 'INSERT INTO para crear filas',
        paragraphs: [
          'INSERT INTO tabla (col1, col2, ...) VALUES (val1, val2, ...) añade una o varias filas nuevas. Especificar siempre la lista de columnas evita errores si el esquema cambia.',
          'En este entorno cada ejecución parte de una copia limpia de la base de datos en memoria, así que puedes practicar cambios sin miedo a romper nada.',
        ],
        syntaxNote:
          "INSERT INTO tabla (id, nombre, estado)\nVALUES (101, 'Nuevo registro', 1);",
      },
      {
        title: 'UPDATE y DELETE con WHERE',
        paragraphs: [
          'UPDATE modifica valores existentes y DELETE elimina filas. Regla de oro: comprueba siempre tu cláusula WHERE antes de ejecutar un UPDATE o DELETE, porque omitirla afecta a TODA la tabla.',
        ],
        syntaxNote:
          'UPDATE tabla\nSET valor = ROUND(valor * 1.10, 2)\nWHERE grupo_id = 1;',
      },
    ],
  },
  {
    id: 'mod-8-entrevistas',
    number: 8,
    title: 'Entrevistas Técnicas SQL',
    shortTitle: 'Entrevistas Técnicas',
    difficulty: 'avanzado',
    summary:
      'Prepárate para pruebas técnicas reales: Top-N por grupo, variación mensual con LAG, participación porcentual, pivotes condicionales, retención y análisis de pares.',
    theory: [
      {
        title: 'Estrategia de entrevista y patrones de ventana',
        paragraphs: [
          'En una entrevista técnica conviene dividir el problema en pasos legibles usando CTEs (WITH), explicar en voz alta el grano de cada tabla y cuidar los casos borde: empates, valores NULL y división entera.',
          'Al calcular rankings por grupo, distingue ROW_NUMBER() (sin empates), RANK() (deja huecos) y DENSE_RANK() (conserva empates sin huecos). Para porcentajes en SQLite, multiplica por 100.0 (no 100). Con LAG() comparas cada fila con la anterior dentro de una partición.',
        ],
        syntaxNote:
          'WITH ranking AS (\n  SELECT grupo, nombre, valor,\n    DENSE_RANK() OVER (\n      PARTITION BY grupo\n      ORDER BY valor DESC\n    ) AS rk\n  FROM tabla\n)\nSELECT * FROM ranking WHERE rk <= 2;',
      },
      {
        title: 'Pivotes condicionales, fechas con julianday y pares',
        paragraphs: [
          'SQLite no incluye PIVOT nativo, pero en entrevistas se resuelve con agregación condicional: SUM(CASE WHEN condicion THEN 1 ELSE 0 END). Cuando uses LEFT JOIN para conservar grupos sin actividad, coloca las condiciones sobre la tabla derecha dentro del CASE, nunca en el WHERE.',
          'Para calcular días entre dos fechas ISO (YYYY-MM-DD) usa julianday(fecha_b) - julianday(fecha_a). Para encontrar pares coexistentes sin duplicar ni reflejar (A, B) y (B, A), haz un Self-Join con a.id < b.id.',
        ],
        syntaxNote:
          "SELECT grupo,\n  SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) AS activos,\n  SUM(CASE WHEN estado = 'inactivo' THEN 1 ELSE 0 END) AS inactivos\nFROM tabla\nGROUP BY grupo;",
      },
    ],
  },
];

export const ALL_EXERCISES: Exercise[] = DATASET_CONTENTS.flatMap(
  (ds) => ds.exercises
);

export const CURRICULUM = MODULES;

export function getModuleById(id: string): ModuleDefinition | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getExerciseById(id: string): Exercise | undefined {
  return ALL_EXERCISES.find((ex) => ex.id === id);
}

export function getModuleForExercise(
  exerciseId: string
): ModuleDefinition | undefined {
  const ex = getExerciseById(exerciseId);
  if (!ex) return undefined;
  return getModuleById(ex.moduleId);
}

export function getExercisesForDataset(datasetId: DatasetId): Exercise[] {
  return getDatasetContent(datasetId).exercises;
}

export function getExercisesForModuleAndDataset(
  moduleId: string,
  datasetId: DatasetId
): Exercise[] {
  return getExercisesForDataset(datasetId).filter(
    (ex) => ex.moduleId === moduleId
  );
}

export function getTheorySectionsForModuleAndDataset(
  moduleId: string,
  datasetId: DatasetId
): TheorySection[] {
  const mod = getModuleById(moduleId) ?? MODULES[0];
  const dataset = getDatasetContent(datasetId);
  const fallbackDataset = getDatasetContent(DEFAULT_DATASET_ID);

  const dsExamples = dataset.theoryExamples[mod.id];
  const fallbackExamples = fallbackDataset.theoryExamples[mod.id];

  return mod.theory.map((concept, idx) => {
    const customExamples = dsExamples?.[idx];
    if (customExamples && customExamples.length > 0) {
      return {
        ...concept,
        examples: customExamples,
      };
    }
    return {
      ...concept,
      examples: fallbackExamples?.[idx] ?? [],
      examplesSourceDataset:
        datasetId !== DEFAULT_DATASET_ID
          ? fallbackDataset.meta.shortName
          : undefined,
    };
  });
}
