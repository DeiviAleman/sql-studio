import type { CurriculumModule, Exercise } from '../types/curriculum';

export const CURRICULUM: CurriculumModule[] = [
  // =========================================================================
  // MÓDULO 1 — BÁSICO: Fundamentos de SELECT
  // =========================================================================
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
        examples: [
          {
            label: 'Ver nombres y correos de clientes',
            description: 'Consulta básica proyectando dos columnas.',
            sql: 'SELECT nombre, email\nFROM clientes;',
          },
          {
            label: 'Usar alias en productos',
            description: 'Renombra columnas con AS para mejorar la lectura.',
            sql: 'SELECT nombre AS producto, precio AS precio_eur\nFROM productos\nLIMIT 5;',
          },
        ],
      },
      {
        title: 'DISTINCT, ORDER BY y LIMIT',
        paragraphs: [
          'DISTINCT elimina filas repetidas en el resultado. ORDER BY ordena las filas de forma ascendente (ASC, por defecto) o descendente (DESC).',
          'LIMIT restringe cuántas filas devuelve la consulta, muy útil para obtener rankings o muestras rápidas (por ejemplo, el Top 5).',
        ],
        syntaxNote:
          'SELECT DISTINCT columna\nFROM tabla\nORDER BY columna DESC\nLIMIT 5;',
        examples: [
          {
            label: 'Estados distintos de pedidos',
            description: 'Elimina duplicados y ordena alfabéticamente.',
            sql: 'SELECT DISTINCT estado\nFROM pedidos\nORDER BY estado ASC;',
          },
          {
            label: 'Top 3 empleados mejor pagados',
            description: 'Ordena de mayor a menor salario y toma 3 filas.',
            sql: 'SELECT nombre, cargo, salario\nFROM empleados\nORDER BY salario DESC\nLIMIT 3;',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-01',
        moduleId: 'mod-1-select',
        order: 1,
        title: 'Columnas y alias de clientes',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Muestra todos los clientes con su nombre, ciudad y país, usando los alias exactos: cliente, ciudad y pais. Ordena el resultado por cliente de forma ascendente.',
        expectedNote:
          'Columnas exactas: cliente, ciudad, pais · Orden: cliente ASC',
        relevantTables: ['clientes'],
        starterSql: '-- Escribe tu consulta SELECT aquí\n',
        solutionSql: `SELECT nombre AS cliente, ciudad, pais
FROM clientes
ORDER BY cliente ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Consulta la tabla clientes con SELECT ... FROM clientes.',
          'Usa AS cliente para renombrar la columna nombre.',
          'Añade ORDER BY cliente ASC (o ORDER BY nombre ASC) al final.',
        ],
      },
      {
        id: 'ex-02',
        moduleId: 'mod-1-select',
        order: 2,
        title: 'Países únicos de clientes',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Obtén la lista sin duplicados de todos los países donde tenemos clientes registrados. Devuelve una sola columna llamada pais, ordenada alfabéticamente (A-Z).',
        expectedNote: 'Columna exacta: pais · Sin duplicados · Orden: pais ASC',
        relevantTables: ['clientes'],
        starterSql: '-- Lista cada país una sola vez\n',
        solutionSql: `SELECT DISTINCT pais
FROM clientes
ORDER BY pais ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Usa SELECT DISTINCT para evitar países repetidos.',
          'La columna en la tabla clientes se llama pais.',
          'Ordena alfabéticamente con ORDER BY pais ASC.',
        ],
      },
      {
        id: 'ex-03',
        moduleId: 'mod-1-select',
        order: 3,
        title: 'Top 5 productos más caros',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Lista los 5 productos más caros del catálogo mostrando nombre y precio, ordenados de mayor a menor precio.',
        expectedNote:
          'Columnas: nombre, precio · Orden: precio DESC · Máximo 5 filas',
        relevantTables: ['productos'],
        starterSql: '-- Muestra los 5 productos con mayor precio\n',
        solutionSql: `SELECT nombre, precio
FROM productos
ORDER BY precio DESC
LIMIT 5;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Usa ORDER BY precio DESC para poner los más caros primero.',
          'Añade LIMIT 5 para devolver solo los primeros cinco.',
        ],
      },
      {
        id: 'ex-04',
        moduleId: 'mod-1-select',
        order: 4,
        title: 'Valor total del inventario por producto',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Calcula el valor en inventario de cada producto multiplicando precio por stock. Muestra: nombre, precio, stock y valor_inventario (redondeado a 2 decimales con ROUND). Ordena por valor_inventario de mayor a menor y luego por nombre ASC para desempatar.',
        expectedNote:
          'Columnas exactas: nombre, precio, stock, valor_inventario · Orden: valor_inventario DESC, nombre ASC',
        relevantTables: ['productos'],
        starterSql: '-- Calcula ROUND(precio * stock, 2) AS valor_inventario\n',
        solutionSql: `SELECT
  nombre,
  precio,
  stock,
  ROUND(precio * stock, 2) AS valor_inventario
FROM productos
ORDER BY valor_inventario DESC, nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Puedes hacer operaciones aritméticas directamente dentro de SELECT.',
          'Envuelve la multiplicación en ROUND(precio * stock, 2) AS valor_inventario.',
          'Usa ORDER BY valor_inventario DESC, nombre ASC.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 2 — BÁSICO: Filtrado con WHERE
  // =========================================================================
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
          "SELECT nombre, precio\nFROM productos\nWHERE precio BETWEEN 50 AND 200\n  AND categoria_id IN (2, 4);",
        examples: [
          {
            label: 'Pedidos entregados mayores a 500',
            description: 'Combina igualdad y comparación con AND.',
            sql: "SELECT id, fecha, estado, total\nFROM pedidos\nWHERE estado = 'entregado' AND total > 500\nORDER BY total DESC;",
          },
          {
            label: 'Clientes de España o México',
            description: 'Usa IN para filtrar varios valores.',
            sql: "SELECT nombre, ciudad, pais\nFROM clientes\nWHERE pais IN ('España', 'México')\nORDER BY pais, ciudad;",
          },
        ],
      },
      {
        title: 'Patrones con LIKE y valores NULL',
        paragraphs: [
          'LIKE busca patrones en texto: % representa cero o más caracteres, y _ representa exactamente un carácter. En SQLite, LIKE no distingue mayúsculas/minúsculas para caracteres ASCII.',
          'NULL significa "valor ausente o desconocido". Nunca compares con = NULL; usa siempre IS NULL o IS NOT NULL.',
        ],
        syntaxNote:
          "SELECT nombre, email\nFROM clientes\nWHERE telefono IS NULL\n  AND email LIKE '%@correo.es';",
        examples: [
          {
            label: 'Productos que contienen "Pro" o "4K"',
            description: 'Búsqueda de subcadenas con LIKE y comodines %.',
            sql: "SELECT nombre, precio\nFROM productos\nWHERE nombre LIKE '%Pro%' OR nombre LIKE '%4K%';",
          },
          {
            label: 'Reseñas sin comentario escrito',
            description: 'Detecta campos nulos correctamente con IS NULL.',
            sql: 'SELECT id, producto_id, calificacion, comentario\nFROM resenas\nWHERE comentario IS NULL;',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-05',
        moduleId: 'mod-2-where',
        order: 5,
        title: 'Productos activos en rango de precio',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Encuentra los productos activos (activo = 1) cuyo precio esté entre 50 y 250 inclusive. Muestra nombre, precio y stock, ordenados por precio de menor a mayor.',
        expectedNote:
          'Columnas: nombre, precio, stock · Filtro: activo = 1 y precio BETWEEN 50 AND 250 · Orden: precio ASC',
        relevantTables: ['productos'],
        starterSql: '-- Filtra productos activos con precio entre 50 y 250\n',
        solutionSql: `SELECT nombre, precio, stock
FROM productos
WHERE activo = 1
  AND precio BETWEEN 50 AND 250
ORDER BY precio ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Usa activo = 1 para excluir productos inactivos.',
          'BETWEEN 50 AND 250 incluye tanto 50 como 250.',
          'Ordena con ORDER BY precio ASC.',
        ],
      },
      {
        id: 'ex-06',
        moduleId: 'mod-2-where',
        order: 6,
        title: 'Pedidos en curso o cancelados',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Obtén los pedidos cuyo estado sea "pendiente" o "cancelado" usando el operador IN. Muestra id, fecha, estado y total, ordenados por fecha de más reciente a más antigua.',
        expectedNote:
          'Columnas: id, fecha, estado, total · Orden: fecha DESC',
        relevantTables: ['pedidos'],
        starterSql: '-- Usa WHERE estado IN (...)\n',
        solutionSql: `SELECT id, fecha, estado, total
FROM pedidos
WHERE estado IN ('pendiente', 'cancelado')
ORDER BY fecha DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bIN\\b', label: 'el operador IN' }],
        hints: [
          'Los estados de texto van entre comillas simples: (\'pendiente\', \'cancelado\').',
          'Ordena con ORDER BY fecha DESC.',
        ],
      },
      {
        id: 'ex-07',
        moduleId: 'mod-2-where',
        order: 7,
        title: 'Búsqueda de correos o nombres',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Lista los clientes cuyo email termine en ".es" o cuyo nombre empiece por "M". Muestra nombre, email y pais, ordenados por nombre ASC.',
        expectedNote:
          'Columnas: nombre, email, pais · Filtro: LIKE + OR · Orden: nombre ASC',
        relevantTables: ['clientes'],
        starterSql: '-- Usa LIKE con el comodín %\n',
        solutionSql: `SELECT nombre, email, pais
FROM clientes
WHERE email LIKE '%.es' OR nombre LIKE 'M%'
ORDER BY nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bLIKE\\b', label: 'el operador LIKE' }],
        hints: [
          'email LIKE \'%.es\' coincide con correos terminados en .es.',
          'nombre LIKE \'M%\' coincide con nombres que empiezan por M.',
          'Únelos con OR y ordena por nombre ASC.',
        ],
      },
      {
        id: 'ex-08',
        moduleId: 'mod-2-where',
        order: 8,
        title: 'Clientes sin teléfono registrado',
        difficulty: 'basico',
        kind: 'select',
        prompt:
          'Identifica a los clientes que no tienen teléfono registrado (valor NULL). Muestra nombre, email y ciudad, ordenados por nombre ASC.',
        expectedNote:
          'Columnas: nombre, email, ciudad · Filtro: telefono IS NULL · Orden: nombre ASC',
        relevantTables: ['clientes'],
        starterSql: '-- Recuerda: los nulos se comparan con IS NULL\n',
        solutionSql: `SELECT nombre, email, ciudad
FROM clientes
WHERE telefono IS NULL
ORDER BY nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bIS\\s+NULL\\b', label: 'IS NULL' },
        ],
        hints: [
          'No uses telefono = NULL; en SQL eso nunca devuelve filas.',
          'Usa WHERE telefono IS NULL.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 3 — INTERMEDIO: Agregaciones, GROUP BY y HAVING
  // =========================================================================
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
          'SELECT categoria_id, COUNT(*) AS total, ROUND(AVG(precio), 2) AS precio_medio\nFROM productos\nGROUP BY categoria_id;',
        examples: [
          {
            label: 'Resumen salarial de la empresa',
            description: 'Agrega toda la tabla empleados sin GROUP BY.',
            sql: 'SELECT\n  COUNT(*) AS num_empleados,\n  ROUND(AVG(salario), 2) AS salario_promedio,\n  MAX(salario) AS salario_maximo\nFROM empleados;',
          },
          {
            label: 'Empleados por departamento',
            description: 'Agrupa salarios y conteos por departamento.',
            sql: 'SELECT\n  departamento,\n  COUNT(*) AS personas,\n  ROUND(AVG(salario), 2) AS salario_medio\nFROM empleados\nGROUP BY departamento\nORDER BY personas DESC, departamento ASC;',
          },
        ],
      },
      {
        title: 'Diferencia entre WHERE y HAVING',
        paragraphs: [
          'WHERE filtra filas individuales ANTES de agrupar. HAVING filtra grupos completos DESPUÉS de aplicar GROUP BY y calcular las agregaciones.',
          'Por ejemplo, para saber qué clientes han hecho más de 1 pedido, debes contar con GROUP BY cliente_id y filtrar con HAVING COUNT(*) > 1.',
        ],
        syntaxNote:
          'SELECT cliente_id, COUNT(*) AS num_pedidos\nFROM pedidos\nGROUP BY cliente_id\nHAVING COUNT(*) > 1;',
        examples: [
          {
            label: 'Productos con valoración media >= 4.5',
            description: 'Filtra grupos ya agregados usando HAVING.',
            sql: 'SELECT producto_id, COUNT(*) AS resenas, ROUND(AVG(calificacion), 2) AS promedio\nFROM resenas\nGROUP BY producto_id\nHAVING AVG(calificacion) >= 4.5\nORDER BY promedio DESC;',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-09',
        moduleId: 'mod-3-group-by',
        order: 9,
        title: 'Métricas globales de pedidos entregados',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Para los pedidos con estado "entregado", calcula: total_pedidos (cantidad), ingresos_totales (suma de total, redondeada a 2 decimales) y ticket_promedio (promedio de total, redondeado a 2 decimales).',
        expectedNote:
          'Una fila con columnas exactas: total_pedidos, ingresos_totales, ticket_promedio',
        relevantTables: ['pedidos'],
        starterSql: '-- Agrega solo los pedidos con estado = \'entregado\'\n',
        solutionSql: `SELECT
  COUNT(*) AS total_pedidos,
  ROUND(SUM(total), 2) AS ingresos_totales,
  ROUND(AVG(total), 2) AS ticket_promedio
FROM pedidos
WHERE estado = 'entregado';`,
        orderMatters: false,
        checkColumnNames: true,
        hints: [
          'Filtra primero con WHERE estado = \'entregado\'.',
          'Usa COUNT(*), ROUND(SUM(total), 2) y ROUND(AVG(total), 2).',
        ],
      },
      {
        id: 'ex-10',
        moduleId: 'mod-3-group-by',
        order: 10,
        title: 'Catálogo por categoría',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Agrupa la tabla productos por categoria_id y muestra: categoria_id, num_productos (cantidad de productos) y precio_promedio (redondeado a 2 decimales). Ordena por categoria_id ASC.',
        expectedNote:
          'Columnas exactas: categoria_id, num_productos, precio_promedio · Orden: categoria_id ASC',
        relevantTables: ['productos'],
        starterSql: '-- Agrupa los productos por categoria_id\n',
        solutionSql: `SELECT
  categoria_id,
  COUNT(*) AS num_productos,
  ROUND(AVG(precio), 2) AS precio_promedio
FROM productos
GROUP BY categoria_id
ORDER BY categoria_id ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' },
        ],
        hints: [
          'Incluye GROUP BY categoria_id.',
          'Calcula COUNT(*) AS num_productos y ROUND(AVG(precio), 2) AS precio_promedio.',
        ],
      },
      {
        id: 'ex-11',
        moduleId: 'mod-3-group-by',
        order: 11,
        title: 'Clientes recurrentes (HAVING)',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Encuentra los cliente_id que han realizado más de 1 pedido en total (sin importar el estado). Muestra: cliente_id, total_pedidos y gasto_total (suma de total redondeada a 2 decimales). Ordena por total_pedidos DESC y luego por gasto_total DESC.',
        expectedNote:
          'Columnas exactas: cliente_id, total_pedidos, gasto_total · Orden: total_pedidos DESC, gasto_total DESC',
        relevantTables: ['pedidos'],
        starterSql: '-- Agrupa por cliente_id y filtra con HAVING\n',
        solutionSql: `SELECT
  cliente_id,
  COUNT(*) AS total_pedidos,
  ROUND(SUM(total), 2) AS gasto_total
FROM pedidos
GROUP BY cliente_id
HAVING COUNT(*) > 1
ORDER BY total_pedidos DESC, gasto_total DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bHAVING\\b', label: 'la cláusula HAVING' },
        ],
        hints: [
          'Agrupa con GROUP BY cliente_id.',
          'Usa HAVING COUNT(*) > 1 para conservar solo clientes con 2 o más pedidos.',
          'Ordena por total_pedidos DESC, gasto_total DESC.',
        ],
      },
      {
        id: 'ex-12',
        moduleId: 'mod-3-group-by',
        order: 12,
        title: 'Ingresos por estado de pedido',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Muestra cada estado de pedido junto con la cantidad de pedidos (cantidad) y el importe acumulado (monto_total, redondeado a 2 decimales). Ordena por monto_total de mayor a menor.',
        expectedNote:
          'Columnas exactas: estado, cantidad, monto_total · Orden: monto_total DESC',
        relevantTables: ['pedidos'],
        starterSql: '-- Agrupa pedidos por estado\n',
        solutionSql: `SELECT
  estado,
  COUNT(*) AS cantidad,
  ROUND(SUM(total), 2) AS monto_total
FROM pedidos
GROUP BY estado
ORDER BY monto_total DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        hints: [
          'Usa GROUP BY estado.',
          'Suma total con ROUND(SUM(total), 2) AS monto_total.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 4 — INTERMEDIO: Combinación de Tablas (JOIN)
  // =========================================================================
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
          'Usa alias cortos (como p para productos, c para categorias) para escribir consultas limpias y evitar ambigüedades cuando dos tablas tienen columnas con el mismo nombre (por ejemplo, id o nombre).',
        ],
        syntaxNote:
          'SELECT p.nombre AS producto, c.nombre AS categoria\nFROM productos p\nINNER JOIN categorias c ON p.categoria_id = c.id;',
        examples: [
          {
            label: 'Reseñas con nombre de producto y cliente',
            description: 'Combina tres tablas con INNER JOIN.',
            sql: 'SELECT\n  p.nombre AS producto,\n  c.nombre AS cliente,\n  r.calificacion\nFROM resenas r\nINNER JOIN productos p ON r.producto_id = p.id\nINNER JOIN clientes c ON r.cliente_id = c.id\nORDER BY r.calificacion DESC, p.nombre ASC\nLIMIT 8;',
          },
        ],
      },
      {
        title: 'LEFT JOIN y Self-Join',
        paragraphs: [
          'LEFT JOIN devuelve TODAS las filas de la tabla izquierda, aunque no tengan coincidencia en la derecha (en cuyo caso sus columnas aparecen como NULL). Es ideal para encontrar registros sin actividad usando WHERE derecha.id IS NULL.',
          'Un Self-Join une una tabla consigo misma usando dos alias distintos; es la técnica clásica para leer jerarquías como empleado → jefe en la tabla empleados.',
        ],
        syntaxNote:
          'SELECT e.nombre AS empleado, j.nombre AS jefe\nFROM empleados e\nLEFT JOIN empleados j ON e.jefe_id = j.id;',
        examples: [
          {
            label: 'Productos sin reseñas',
            description: 'Patrón LEFT JOIN + IS NULL para detectar ausencias.',
            sql: 'SELECT p.nombre\nFROM productos p\nLEFT JOIN resenas r ON p.id = r.producto_id\nWHERE r.id IS NULL\nORDER BY p.nombre ASC;',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-13',
        moduleId: 'mod-4-joins',
        order: 13,
        title: 'Productos con el nombre de su categoría',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Muestra todos los productos junto con el nombre de su categoría. Devuelve las columnas exactas: producto, categoria y precio. Ordena por categoria ASC y luego por precio DESC.',
        expectedNote:
          'Columnas exactas: producto, categoria, precio · Orden: categoria ASC, precio DESC',
        relevantTables: ['productos', 'categorias'],
        starterSql: '-- Une productos con categorias usando INNER JOIN\n',
        solutionSql: `SELECT
  p.nombre AS producto,
  c.nombre AS categoria,
  p.precio
FROM productos p
INNER JOIN categorias c ON p.categoria_id = c.id
ORDER BY categoria ASC, p.precio DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
        hints: [
          'Relaciona productos.categoria_id = categorias.id.',
          'Renombra p.nombre AS producto y c.nombre AS categoria.',
        ],
      },
      {
        id: 'ex-14',
        moduleId: 'mod-4-joins',
        order: 14,
        title: 'Clientes que nunca han comprado',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Usa LEFT JOIN para encontrar los clientes que todavía no tienen ningún pedido registrado. Muestra nombre, email y pais, ordenados por nombre ASC.',
        expectedNote:
          'Columnas exactas: nombre, email, pais · Orden: nombre ASC',
        relevantTables: ['clientes', 'pedidos'],
        starterSql: '-- Usa LEFT JOIN y filtra donde el pedido sea NULL\n',
        solutionSql: `SELECT
  c.nombre,
  c.email,
  c.pais
FROM clientes c
LEFT JOIN pedidos p ON c.id = p.cliente_id
WHERE p.id IS NULL
ORDER BY c.nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' },
        ],
        hints: [
          'Haz FROM clientes c LEFT JOIN pedidos p ON c.id = p.cliente_id.',
          'Filtra las filas sin pedido con WHERE p.id IS NULL.',
        ],
      },
      {
        id: 'ex-15',
        moduleId: 'mod-4-joins',
        order: 15,
        title: 'Detalle completo del pedido #1 y #8',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Une pedidos, clientes, detalle_pedidos y productos para listar las líneas de los pedidos 1 y 8. Muestra: pedido_id, cliente, producto, cantidad y subtotal (ROUND(cantidad * precio_unitario, 2)). Ordena por pedido_id ASC y producto ASC.',
        expectedNote:
          'Columnas exactas: pedido_id, cliente, producto, cantidad, subtotal · Pedidos 1 y 8 · Orden: pedido_id ASC, producto ASC',
        relevantTables: ['pedidos', 'clientes', 'detalle_pedidos', 'productos'],
        starterSql: '-- Encadena 3 INNER JOIN para unir las cuatro tablas\n',
        solutionSql: `SELECT
  p.id AS pedido_id,
  c.nombre AS cliente,
  pr.nombre AS producto,
  dp.cantidad,
  ROUND(dp.cantidad * dp.precio_unitario, 2) AS subtotal
FROM pedidos p
INNER JOIN clientes c ON p.cliente_id = c.id
INNER JOIN detalle_pedidos dp ON p.id = dp.pedido_id
INNER JOIN productos pr ON dp.producto_id = pr.id
WHERE p.id IN (1, 8)
ORDER BY pedido_id ASC, producto ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
        hints: [
          'Empieza en pedidos p y une clientes c ON p.cliente_id = c.id.',
          'Luego une detalle_pedidos dp ON p.id = dp.pedido_id y productos pr ON dp.producto_id = pr.id.',
          'Filtra con WHERE p.id IN (1, 8) y calcula ROUND(dp.cantidad * dp.precio_unitario, 2) AS subtotal.',
        ],
      },
      {
        id: 'ex-16',
        moduleId: 'mod-4-joins',
        order: 16,
        title: 'Organigrama de empleados (Self-Join)',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Lista a todos los empleados junto con el nombre de su jefe directo (usa LEFT JOIN sobre la misma tabla empleados para incluir también a la Directora General, cuyo jefe será NULL). Columnas exactas: empleado, cargo y jefe. Ordena por empleado ASC.',
        expectedNote:
          'Columnas exactas: empleado, cargo, jefe · Incluye a la CEO (jefe = NULL) · Orden: empleado ASC',
        relevantTables: ['empleados'],
        starterSql: '-- Haz LEFT JOIN de empleados consigo misma usando alias e y j\n',
        solutionSql: `SELECT
  e.nombre AS empleado,
  e.cargo,
  j.nombre AS jefe
FROM empleados e
LEFT JOIN empleados j ON e.jefe_id = j.id
ORDER BY e.nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' },
        ],
        hints: [
          'Usa FROM empleados e LEFT JOIN empleados j ON e.jefe_id = j.id.',
          'Si usas INNER JOIN, Laura Gómez desaparecerá porque jefe_id es NULL.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 5 — INTERMEDIO-AVANZADO: Subconsultas, CASE y Funciones
  // =========================================================================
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
          'Una subconsulta es una sentencia SELECT anidada dentro de otra consulta. Una subconsulta escalar devuelve un solo valor (útil tras > o =, por ejemplo el salario promedio).',
          'Una subconsulta con IN / NOT IN o EXISTS / NOT EXISTS permite filtrar filas comprobando si pertenecen o no a otro conjunto de resultados.',
        ],
        syntaxNote:
          'SELECT nombre, salario\nFROM empleados\nWHERE salario > (SELECT AVG(salario) FROM empleados);',
        examples: [
          {
            label: 'Empleados que ganan más que el promedio',
            description: 'Compara cada fila contra un valor calculado dinámicamente.',
            sql: 'SELECT nombre, departamento, salario\nFROM empleados\nWHERE salario > (SELECT AVG(salario) FROM empleados)\nORDER BY salario DESC;',
          },
          {
            label: 'Categorías con algún producto mayor a 300',
            description: 'Usa IN con una subconsulta.',
            sql: 'SELECT nombre\nFROM categorias\nWHERE id IN (\n  SELECT categoria_id FROM productos WHERE precio > 300\n)\nORDER BY nombre ASC;',
          },
        ],
      },
      {
        title: 'CASE WHEN, COALESCE y strftime',
        paragraphs: [
          'CASE WHEN ... THEN ... ELSE ... END actúa como un if/else dentro de SQL para crear etiquetas o categorías calculadas.',
          'COALESCE(col, valor_por_defecto) reemplaza NULL por un texto o número legible. En SQLite, strftime(\'%Y-%m\', fecha) extrae año y mes de una fecha ISO (YYYY-MM-DD).',
        ],
        syntaxNote:
          "SELECT nombre,\n  COALESCE(telefono, 'Sin teléfono') AS contacto,\n  strftime('%Y', fecha_registro) AS anio\nFROM clientes;",
        examples: [
          {
            label: 'Clasificar pedidos por tamaño',
            description: 'Crea etiquetas condicionales con CASE WHEN.',
            sql: "SELECT id, total,\n  CASE\n    WHEN total >= 600 THEN 'Grande'\n    WHEN total >= 250 THEN 'Mediano'\n    ELSE 'Pequeño'\n  END AS tamano\nFROM pedidos\nLIMIT 8;",
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-17',
        moduleId: 'mod-5-subqueries-case',
        order: 17,
        title: 'Productos por encima del precio promedio',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Encuentra los productos cuyo precio sea estrictamente mayor que el precio promedio de todos los productos. Usa una subconsulta en WHERE. Muestra nombre y precio, ordenados por precio DESC.',
        expectedNote:
          'Columnas exactas: nombre, precio · Subconsulta AVG · Orden: precio DESC',
        relevantTables: ['productos'],
        starterSql: '-- Compara precio contra (SELECT AVG(precio) FROM productos)\n',
        solutionSql: `SELECT nombre, precio
FROM productos
WHERE precio > (SELECT AVG(precio) FROM productos)
ORDER BY precio DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          {
            pattern: '\\(\\s*SELECT\\b',
            label: 'una subconsulta SELECT entre paréntesis',
          },
        ],
        hints: [
          'La subconsulta (SELECT AVG(precio) FROM productos) devuelve un único número.',
          'Compárala con WHERE precio > (...).',
        ],
      },
      {
        id: 'ex-18',
        moduleId: 'mod-5-subqueries-case',
        order: 18,
        title: 'Productos que nunca se han vendido',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Usando una subconsulta con NOT IN o NOT EXISTS, encuentra los productos que no aparecen en ninguna fila de detalle_pedidos. Muestra id, nombre y stock, ordenados por id ASC.',
        expectedNote:
          'Columnas exactas: id, nombre, stock · Orden: id ASC',
        relevantTables: ['productos', 'detalle_pedidos'],
        starterSql: '-- Usa NOT IN o NOT EXISTS con detalle_pedidos\n',
        solutionSql: `SELECT id, nombre, stock
FROM productos
WHERE id NOT IN (
  SELECT DISTINCT producto_id
  FROM detalle_pedidos
)
ORDER BY id ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          {
            pattern: '\\b(NOT\\s+IN|NOT\\s+EXISTS)\\b',
            label: 'NOT IN o NOT EXISTS',
          },
        ],
        hints: [
          'En detalle_pedidos la columna que referencia al producto es producto_id.',
          'Escribe WHERE id NOT IN (SELECT producto_id FROM detalle_pedidos).',
        ],
      },
      {
        id: 'ex-19',
        moduleId: 'mod-5-subqueries-case',
        order: 19,
        title: 'Clasificación de productos por gama',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Clasifica todos los productos según su precio usando CASE WHEN:\n- Menos de 60 → "Económico"\n- De 60 hasta 250 inclusive → "Medio"\n- Más de 250 → "Premium"\nMuestra nombre, precio y gama. Ordena por precio ASC y nombre ASC.',
        expectedNote:
          'Columnas exactas: nombre, precio, gama · Etiquetas: Económico / Medio / Premium · Orden: precio ASC, nombre ASC',
        relevantTables: ['productos'],
        starterSql: '-- Crea la columna calculada gama con CASE WHEN ... END\n',
        solutionSql: `SELECT
  nombre,
  precio,
  CASE
    WHEN precio < 60 THEN 'Económico'
    WHEN precio <= 250 THEN 'Medio'
    ELSE 'Premium'
  END AS gama
FROM productos
ORDER BY precio ASC, nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bCASE\\b', label: 'una expresión CASE WHEN' },
        ],
        hints: [
          'Revisa los acentos exactos: \'Económico\', \'Medio\', \'Premium\'.',
          'Como CASE evalúa en orden, tras WHEN precio < 60 basta WHEN precio <= 250.',
        ],
      },
      {
        id: 'ex-20',
        moduleId: 'mod-5-subqueries-case',
        order: 20,
        title: 'COALESCE y año de registro de clientes',
        difficulty: 'intermedio',
        kind: 'select',
        prompt:
          'Muestra todos los clientes con: nombre, telefono (si es NULL muestra "No registrado" usando COALESCE) y anio_registro (los 4 dígitos del año extraídos con strftime(\'%Y\', fecha_registro)). Ordena por anio_registro ASC y nombre ASC.',
        expectedNote:
          'Columnas exactas: nombre, telefono, anio_registro · Orden: anio_registro ASC, nombre ASC',
        relevantTables: ['clientes'],
        starterSql: "-- Usa COALESCE(telefono, 'No registrado') y strftime('%Y', fecha_registro)\n",
        solutionSql: `SELECT
  nombre,
  COALESCE(telefono, 'No registrado') AS telefono,
  strftime('%Y', fecha_registro) AS anio_registro
FROM clientes
ORDER BY anio_registro ASC, nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bCOALESCE\\b', label: 'COALESCE' },
          { pattern: '\\bstrftime\\b', label: 'strftime' },
        ],
        hints: [
          'COALESCE(telefono, \'No registrado\') AS telefono reemplaza los NULL.',
          'strftime(\'%Y\', fecha_registro) AS anio_registro devuelve el año como texto (ej. "2024").',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 6 — AVANZADO: CTEs (WITH) y Funciones de Ventana
  // =========================================================================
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
          'WITH resumen AS (\n  SELECT cliente_id, SUM(total) AS gasto\n  FROM pedidos\n  GROUP BY cliente_id\n)\nSELECT * FROM resumen WHERE gasto > 500;',
        examples: [
          {
            label: 'Departamentos con salario medio > 50 000',
            description: 'Paso 1 en CTE, paso 2 filtro sobre el resumen.',
            sql: 'WITH salarios_depto AS (\n  SELECT departamento, ROUND(AVG(salario), 2) AS promedio\n  FROM empleados\n  GROUP BY departamento\n)\nSELECT departamento, promedio\nFROM salarios_depto\nWHERE promedio > 50000\nORDER BY promedio DESC;',
          },
        ],
      },
      {
        title: 'Funciones de ventana: OVER, PARTITION BY',
        paragraphs: [
          'A diferencia de GROUP BY (que colapsa filas), las funciones de ventana añaden un cálculo relacionado conservando cada fila individual.',
          'ROW_NUMBER() asigna una posición única dentro de cada partición. SUM(...) OVER (ORDER BY ...) calcula sumas acumuladas (running totals).',
        ],
        syntaxNote:
          'SELECT nombre, departamento, salario,\n  ROW_NUMBER() OVER (\n    PARTITION BY departamento\n    ORDER BY salario DESC\n  ) AS posicion\nFROM empleados;',
        examples: [
          {
            label: 'Diferencia salarial frente al máximo',
            description: 'Usa MAX() OVER() sin colapsar las filas de empleados.',
            sql: 'SELECT\n  nombre,\n  salario,\n  MAX(salario) OVER () - salario AS brecha_al_maximo\nFROM empleados\nORDER BY salario DESC;',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-21',
        moduleId: 'mod-6-ctes-window',
        order: 21,
        title: 'Gasto total por cliente con CTE',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Usa una CTE (WITH) para calcular primero el gasto total de pedidos no cancelados (estado != "cancelado") por cliente_id. Luego únelo con clientes y muestra solo quienes gastaron más de 600: nombre, num_pedidos y gasto_total (redondeado a 2 decimales). Ordena por gasto_total DESC.',
        expectedNote:
          'Columnas exactas: nombre, num_pedidos, gasto_total · Requiere WITH · Orden: gasto_total DESC',
        relevantTables: ['pedidos', 'clientes'],
        starterSql: '-- Define una CTE con WITH gasto_clientes AS (...)\n',
        solutionSql: `WITH gasto_clientes AS (
  SELECT
    cliente_id,
    COUNT(*) AS num_pedidos,
    ROUND(SUM(total), 2) AS gasto_total
  FROM pedidos
  WHERE estado != 'cancelado'
  GROUP BY cliente_id
)
SELECT
  c.nombre,
  g.num_pedidos,
  g.gasto_total
FROM gasto_clientes g
INNER JOIN clientes c ON g.cliente_id = c.id
WHERE g.gasto_total > 600
ORDER BY g.gasto_total DESC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bWITH\\b', label: 'una CTE con WITH' },
        ],
        hints: [
          'En la CTE filtra WHERE estado != \'cancelado\' y agrupa por cliente_id.',
          'En el SELECT principal une la CTE con clientes y filtra WHERE g.gasto_total > 600.',
        ],
      },
      {
        id: 'ex-22',
        moduleId: 'mod-6-ctes-window',
        order: 22,
        title: 'Ranking salarial por departamento',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Usa ROW_NUMBER() con OVER (PARTITION BY ... ORDER BY ...) para numerar a los empleados dentro de cada departamento del salario más alto al más bajo. Muestra: departamento, nombre, salario y puesto. Ordena el resultado final por departamento ASC y puesto ASC.',
        expectedNote:
          'Columnas exactas: departamento, nombre, salario, puesto · Requiere ROW_NUMBER() OVER · Orden: departamento ASC, puesto ASC',
        relevantTables: ['empleados'],
        starterSql: '-- Usa ROW_NUMBER() OVER (PARTITION BY departamento ORDER BY salario DESC)\n',
        solutionSql: `SELECT
  departamento,
  nombre,
  salario,
  ROW_NUMBER() OVER (
    PARTITION BY departamento
    ORDER BY salario DESC
  ) AS puesto
FROM empleados
ORDER BY departamento ASC, puesto ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bROW_NUMBER\\s*\\(', label: 'ROW_NUMBER()' },
          { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
        ],
        hints: [
          'PARTITION BY departamento reinicia el contador en cada departamento.',
          'ORDER BY salario DESC asigna puesto 1 al mayor salario del departamento.',
        ],
      },
      {
        id: 'ex-23',
        moduleId: 'mod-6-ctes-window',
        order: 23,
        title: 'Producto más caro de cada categoría',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Combina una CTE (WITH) y ROW_NUMBER() OVER (...) para obtener únicamente el producto más caro de cada categoría. Muestra: categoria, producto y precio. Ordena por categoria ASC.',
        expectedNote:
          'Columnas exactas: categoria, producto, precio · Requiere WITH y OVER · Orden: categoria ASC',
        relevantTables: ['productos', 'categorias'],
        starterSql: '-- Paso 1: rankea productos por categoría en una CTE\n-- Paso 2: filtra WHERE rn = 1\n',
        solutionSql: `WITH ranking_productos AS (
  SELECT
    c.nombre AS categoria,
    p.nombre AS producto,
    p.precio,
    ROW_NUMBER() OVER (
      PARTITION BY c.id
      ORDER BY p.precio DESC, p.id ASC
    ) AS rn
  FROM productos p
  INNER JOIN categorias c ON p.categoria_id = c.id
)
SELECT categoria, producto, precio
FROM ranking_productos
WHERE rn = 1
ORDER BY categoria ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bWITH\\b', label: 'una CTE con WITH' },
          { pattern: '\\bOVER\\s*\\(', label: 'una función de ventana OVER (...)' },
        ],
        hints: [
          'Une productos con categorias dentro de la CTE.',
          'Añade ROW_NUMBER() OVER (PARTITION BY c.id ORDER BY p.precio DESC) AS rn.',
          'Fuera de la CTE filtra WHERE rn = 1 y ordena por categoria ASC.',
        ],
      },
      {
        id: 'ex-24',
        moduleId: 'mod-6-ctes-window',
        order: 24,
        title: 'Ventas acumuladas mes a mes',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Para los pedidos no cancelados (estado != "cancelado"), calcula las ventas por mes (strftime(\'%Y-%m\', fecha)) y el acumulado histórico mes a mes usando SUM() OVER (ORDER BY mes). Muestra: mes, ventas_mes y ventas_acumuladas (ambas redondeadas a 2 decimales). Ordena por mes ASC.',
        expectedNote:
          'Columnas exactas: mes, ventas_mes, ventas_acumuladas · Requiere SUM() OVER · Orden: mes ASC',
        relevantTables: ['pedidos'],
        starterSql: '-- Paso 1: agrupa ventas por mes en una CTE\n-- Paso 2: calcula SUM(ventas_mes) OVER (ORDER BY mes)\n',
        solutionSql: `WITH ventas_mensuales AS (
  SELECT
    strftime('%Y-%m', fecha) AS mes,
    ROUND(SUM(total), 2) AS ventas_mes
  FROM pedidos
  WHERE estado != 'cancelado'
  GROUP BY strftime('%Y-%m', fecha)
)
SELECT
  mes,
  ventas_mes,
  ROUND(SUM(ventas_mes) OVER (ORDER BY mes ASC), 2) AS ventas_acumuladas
FROM ventas_mensuales
ORDER BY mes ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bOVER\\s*\\(', label: 'una función de ventana OVER (...)' },
        ],
        hints: [
          'Usa WITH ventas_mensuales AS (...) para obtener mes y ventas_mes.',
          'En el SELECT final usa ROUND(SUM(ventas_mes) OVER (ORDER BY mes ASC), 2) AS ventas_acumuladas.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 7 — AVANZADO: Manipulación de Datos (INSERT, UPDATE, DELETE)
  // =========================================================================
  {
    id: 'mod-7-dml',
    number: 7,
    title: 'Manipulación de Datos (DML)',
    shortTitle: 'INSERT, UPDATE, DELETE',
    difficulty: 'avanzado',
    summary:
      'Modifica el contenido de las tablas de forma segura: inserta nuevos registros, actualiza precios o estados y elimina filas obsoletas.',
    theory: [
      {
        title: 'INSERT INTO para crear filas',
        paragraphs: [
          'INSERT INTO tabla (col1, col2, ...) VALUES (val1, val2, ...) añade una o varias filas nuevas. Especificar siempre la lista de columnas evita errores si el esquema cambia.',
          'En este entorno cada ejecución parte de una copia limpia de la base de datos en memoria, así que puedes practicar cambios sin miedo a romper nada.',
        ],
        syntaxNote:
          "INSERT INTO categorias (id, nombre, descripcion)\nVALUES (6, 'Gaming', 'Periféricos y consolas');",
        examples: [
          {
            label: 'Insertar y consultar nueva categoría',
            description: 'Inserta una fila y verifica inmediatamente con SELECT.',
            sql: "INSERT INTO categorias (id, nombre, descripcion)\nVALUES (6, 'Gaming', 'Periféricos para videojuegos');\n\nSELECT * FROM categorias ORDER BY id;",
          },
        ],
      },
      {
        title: 'UPDATE y DELETE con WHERE',
        paragraphs: [
          'UPDATE modifica valores existentes y DELETE elimina filas. ¡Regla de oro: comprueba siempre tu cláusula WHERE antes de ejecutar un UPDATE o DELETE, porque omitirla afecta a TODA la tabla!',
        ],
        syntaxNote:
          'UPDATE productos\nSET precio = ROUND(precio * 1.05, 2)\nWHERE categoria_id = 1;',
        examples: [
          {
            label: 'Simular subida de salario en Soporte',
            description: 'Actualiza una fila y muestra el antes/después.',
            sql: "UPDATE empleados\nSET salario = ROUND(salario * 1.10, 2)\nWHERE departamento = 'Soporte';\n\nSELECT nombre, departamento, salario FROM empleados ORDER BY id;",
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-25',
        moduleId: 'mod-7-dml',
        order: 25,
        title: 'Registrar un nuevo cliente',
        difficulty: 'avanzado',
        kind: 'dml',
        prompt:
          "Inserta en la tabla clientes a un nuevo cliente con estos datos exactos:\n- id: 13\n- nombre: 'Valeria Soto'\n- email: 'valeria.soto@correo.cl'\n- telefono: '+56 9 8765 4321'\n- ciudad: 'Santiago'\n- pais: 'Chile'\n- fecha_registro: '2025-06-20'",
        expectedNote:
          'Sentencia INSERT INTO clientes · Verificaremos la tabla clientes resultante',
        relevantTables: ['clientes'],
        starterSql: '-- Escribe tu INSERT INTO clientes (...) VALUES (...)\n',
        solutionSql: `INSERT INTO clientes (id, nombre, email, telefono, ciudad, pais, fecha_registro)
VALUES (13, 'Valeria Soto', 'valeria.soto@correo.cl', '+56 9 8765 4321', 'Santiago', 'Chile', '2025-06-20');`,
        verifyQuery:
          'SELECT id, nombre, email, telefono, ciudad, pais, fecha_registro FROM clientes ORDER BY id ASC;',
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bINSERT\\s+INTO\\b', label: 'INSERT INTO' },
        ],
        hints: [
          'Lista las 7 columnas en INSERT INTO clientes (id, nombre, email, telefono, ciudad, pais, fecha_registro).',
          'Revisa con cuidado las comillas simples, espacios y la fecha 2025-06-20.',
        ],
      },
      {
        id: 'ex-26',
        moduleId: 'mod-7-dml',
        order: 26,
        title: 'Descuento del 10% en Accesorios',
        difficulty: 'avanzado',
        kind: 'dml',
        prompt:
          'Aplica un 10% de descuento a todos los productos de la categoría Accesorios (categoria_id = 2), redondeando el nuevo precio a 2 decimales con ROUND(precio * 0.9, 2).',
        expectedNote:
          'Sentencia UPDATE productos · Solo categoria_id = 2',
        relevantTables: ['productos'],
        starterSql: '-- Actualiza precio para categoria_id = 2\n',
        solutionSql: `UPDATE productos
SET precio = ROUND(precio * 0.9, 2)
WHERE categoria_id = 2;`,
        verifyQuery:
          'SELECT id, nombre, categoria_id, precio FROM productos ORDER BY id ASC;',
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
        hints: [
          'Un 10% de descuento equivale a multiplicar el precio por 0.9.',
          'No olvides WHERE categoria_id = 2 para no descontar todo el catálogo.',
        ],
      },
      {
        id: 'ex-27',
        moduleId: 'mod-7-dml',
        order: 27,
        title: 'Desactivar productos agotados',
        difficulty: 'avanzado',
        kind: 'dml',
        prompt:
          'Marca como inactivos (activo = 0) todos los productos cuyo stock sea igual a 0.',
        expectedNote: 'Sentencia UPDATE productos · Filtro: stock = 0',
        relevantTables: ['productos'],
        starterSql: '-- Actualiza activo = 0 donde stock sea 0\n',
        solutionSql: `UPDATE productos
SET activo = 0
WHERE stock = 0;`,
        verifyQuery:
          'SELECT id, nombre, stock, activo FROM productos ORDER BY id ASC;',
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
        hints: [
          'Usa UPDATE productos SET activo = 0 WHERE stock = 0;',
        ],
      },
      {
        id: 'ex-28',
        moduleId: 'mod-7-dml',
        order: 28,
        title: 'Eliminar reseñas con calificación 1',
        difficulty: 'avanzado',
        kind: 'dml',
        prompt:
          'Elimina de la tabla resenas todas las valoraciones cuya calificacion sea igual a 1.',
        expectedNote: 'Sentencia DELETE FROM resenas · Filtro: calificacion = 1',
        relevantTables: ['resenas'],
        starterSql: '-- Elimina las reseñas con calificacion = 1\n',
        solutionSql: `DELETE FROM resenas
WHERE calificacion = 1;`,
        verifyQuery:
          'SELECT id, producto_id, cliente_id, calificacion FROM resenas ORDER BY id ASC;',
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bDELETE\\s+FROM\\b', label: 'DELETE FROM' },
        ],
        hints: [
          'Usa DELETE FROM resenas WHERE calificacion = 1;',
          'Comprueba que el WHERE no falte para conservar las demás reseñas.',
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 8 — AVANZADO: Entrevistas Técnicas SQL
  // =========================================================================
  {
    id: 'mod-8-entrevistas',
    number: 8,
    title: 'Entrevistas Técnicas SQL',
    shortTitle: 'Entrevistas Técnicas',
    difficulty: 'avanzado',
    summary:
      'Prepárate para pruebas técnicas reales: Top-N por grupo, variación mensual con LAG, participación porcentual, pivotes condicionales, retención y análisis de cesta.',
    theory: [
      {
        title: 'Estrategia de entrevista y patrones de ventana',
        paragraphs: [
          'En una entrevista técnica conviene dividir el problema en pasos legibles usando CTEs (WITH), explicar en voz alta el grano de cada tabla (una fila por pedido, por producto, etc.) y cuidar los casos borde: empates, valores NULL y división entera.',
          'Al calcular rankings por grupo, distingue ROW_NUMBER() (numera sin empates), RANK() (deja huecos tras un empate) y DENSE_RANK() (conserva empates sin dejar huecos). Para porcentajes en SQLite, multiplica por 100.0 (no por 100) para evitar división entera. Con LAG() puedes comparar cada fila con la anterior dentro de una partición.',
        ],
        syntaxNote:
          'WITH ranking AS (\n  SELECT departamento, nombre, salario,\n    DENSE_RANK() OVER (\n      PARTITION BY departamento\n      ORDER BY salario DESC\n    ) AS rk\n  FROM empleados\n)\nSELECT * FROM ranking WHERE rk <= 2;',
        examples: [
          {
            label: 'Top 2 productos más caros por categoría',
            description: 'Patrón Top-N por grupo con CTE y DENSE_RANK().',
            sql: 'WITH ranking_cat AS (\n  SELECT\n    c.nombre AS categoria,\n    p.nombre AS producto,\n    p.precio,\n    DENSE_RANK() OVER (\n      PARTITION BY p.categoria_id\n      ORDER BY p.precio DESC\n    ) AS rk\n  FROM productos p\n  INNER JOIN categorias c ON p.categoria_id = c.id\n)\nSELECT categoria, producto, precio, rk\nFROM ranking_cat\nWHERE rk <= 2\nORDER BY categoria ASC, rk ASC, producto ASC;',
          },
          {
            label: 'Comparar cada pedido con el anterior del cliente',
            description: 'Usa LAG() particionado por cliente y ordenado por fecha.',
            sql: "SELECT\n  c.nombre AS cliente,\n  p.fecha,\n  p.total,\n  LAG(p.total) OVER (\n    PARTITION BY p.cliente_id\n    ORDER BY p.fecha ASC, p.id ASC\n  ) AS total_anterior\nFROM pedidos p\nINNER JOIN clientes c ON p.cliente_id = c.id\nWHERE p.estado != 'cancelado'\nORDER BY c.nombre ASC, p.fecha ASC;",
          },
        ],
      },
      {
        title: 'Pivotes condicionales, fechas con julianday y pares',
        paragraphs: [
          'SQLite no incluye PIVOT nativo, pero en entrevistas se resuelve siempre con agregación condicional: SUM(CASE WHEN condicion THEN 1 ELSE 0 END). Cuando uses LEFT JOIN para conservar grupos sin actividad, coloca las condiciones sobre la tabla derecha dentro del CASE (o del ON), nunca en el WHERE, para no descartar los ceros.',
          'Para calcular días entre dos fechas ISO (YYYY-MM-DD) usa julianday(fecha_b) - julianday(fecha_a). Para encontrar pares de elementos comprados juntos sin duplicar ni reflejar (A, B) y (B, A), haz un Self-Join con a.producto_id < b.producto_id.',
        ],
        syntaxNote:
          "SELECT categoria_id,\n  SUM(CASE WHEN activo = 1 THEN 1 ELSE 0 END) AS activos,\n  SUM(CASE WHEN activo = 0 THEN 1 ELSE 0 END) AS inactivos\nFROM productos\nGROUP BY categoria_id;",
        examples: [
          {
            label: 'Resumen pivote de productos activos vs inactivos',
            description: 'Transforma estados en columnas usando SUM(CASE WHEN ...).',
            sql: 'SELECT\n  c.nombre AS categoria,\n  SUM(CASE WHEN p.activo = 1 THEN 1 ELSE 0 END) AS activos,\n  SUM(CASE WHEN p.activo = 0 THEN 1 ELSE 0 END) AS inactivos\nFROM categorias c\nLEFT JOIN productos p ON c.id = p.categoria_id\nGROUP BY c.id, c.nombre\nORDER BY c.nombre ASC;',
          },
          {
            label: 'Días hasta el primer pedido de cada cliente',
            description: 'Calcula diferencias de fechas en SQLite usando julianday().',
            sql: "SELECT\n  c.nombre AS cliente,\n  c.fecha_registro,\n  MIN(p.fecha) AS primer_pedido,\n  CAST(julianday(MIN(p.fecha)) - julianday(c.fecha_registro) AS INTEGER) AS dias_hasta_compra\nFROM clientes c\nINNER JOIN pedidos p ON c.id = p.cliente_id\nWHERE p.estado != 'cancelado'\nGROUP BY c.id, c.nombre, c.fecha_registro\nORDER BY dias_hasta_compra ASC;",
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex-29',
        moduleId: 'mod-8-entrevistas',
        order: 29,
        title: 'Top 2 salarios por departamento',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Clásico de entrevista (estilo LeetCode #185): usa una CTE (WITH) y DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) para obtener los 2 salarios más altos de cada departamento (incluyendo posibles empates con ranking <= 2). Muestra: departamento, nombre, salario y ranking. Ordena por departamento ASC, ranking ASC y nombre ASC.',
        expectedNote:
          'Columnas exactas: departamento, nombre, salario, ranking · Requiere WITH y DENSE_RANK() OVER · Orden: departamento ASC, ranking ASC, nombre ASC',
        relevantTables: ['empleados'],
        starterSql: '-- Paso 1: rankea salarios por departamento con DENSE_RANK()\n-- Paso 2: filtra WHERE ranking <= 2\n',
        solutionSql: `WITH ranking_salarios AS (
  SELECT
    departamento,
    nombre,
    salario,
    DENSE_RANK() OVER (
      PARTITION BY departamento
      ORDER BY salario DESC
    ) AS ranking
  FROM empleados
)
SELECT departamento, nombre, salario, ranking
FROM ranking_salarios
WHERE ranking <= 2
ORDER BY departamento ASC, ranking ASC, nombre ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bWITH\\b', label: 'una CTE con WITH' },
          { pattern: '\\bDENSE_RANK\\s*\\(', label: 'DENSE_RANK()' },
          { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
        ],
        hints: [
          'En la CTE define DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) AS ranking.',
          'En el SELECT externo filtra WHERE ranking <= 2.',
          'Ordena por departamento ASC, ranking ASC, nombre ASC.',
        ],
      },
      {
        id: 'ex-30',
        moduleId: 'mod-8-entrevistas',
        order: 30,
        title: 'Crecimiento de ventas mes a mes (MoM %)',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Para los pedidos no cancelados (estado != "cancelado"), calcula las ventas totales de cada mes (mes con strftime(\'%Y-%m\', fecha), ventas_mes redondeado a 2 decimales), el valor del mes anterior usando LAG(ventas_mes) OVER (ORDER BY mes) como ventas_mes_anterior, y la variación porcentual MoM redondeada a 2 decimales: ROUND((ventas_mes - ventas_mes_anterior) * 100.0 / ventas_mes_anterior, 2) AS variacion_pct. Ordena por mes ASC.',
        expectedNote:
          'Columnas exactas: mes, ventas_mes, ventas_mes_anterior, variacion_pct · Requiere LAG() OVER · Orden: mes ASC',
        relevantTables: ['pedidos'],
        starterSql: '-- Paso 1: agrupa ventas mensuales en una CTE\n-- Paso 2: calcula ventas_mes_anterior con LAG() en otra CTE o subconsulta\n',
        solutionSql: `WITH ventas_mensuales AS (
  SELECT
    strftime('%Y-%m', fecha) AS mes,
    ROUND(SUM(total), 2) AS ventas_mes
  FROM pedidos
  WHERE estado != 'cancelado'
  GROUP BY strftime('%Y-%m', fecha)
),
con_anterior AS (
  SELECT
    mes,
    ventas_mes,
    LAG(ventas_mes) OVER (ORDER BY mes ASC) AS ventas_mes_anterior
  FROM ventas_mensuales
)
SELECT
  mes,
  ventas_mes,
  ventas_mes_anterior,
  ROUND((ventas_mes - ventas_mes_anterior) * 100.0 / ventas_mes_anterior, 2) AS variacion_pct
FROM con_anterior
ORDER BY mes ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bLAG\\s*\\(', label: 'LAG()' },
          { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
        ],
        hints: [
          'En una primera CTE obtén mes y ventas_mes filtrando WHERE estado != \'cancelado\'.',
          'En una segunda CTE añade LAG(ventas_mes) OVER (ORDER BY mes ASC) AS ventas_mes_anterior.',
          'Multiplica por 100.0 (no 100) al calcular variacion_pct; en el primer mes quedará NULL automáticamente.',
        ],
      },
      {
        id: 'ex-31',
        moduleId: 'mod-8-entrevistas',
        order: 31,
        title: 'Participación porcentual por categoría (% del total)',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Usando solo pedidos no cancelados (estado != "cancelado"), une detalle_pedidos, pedidos, productos y categorias para calcular los ingresos de cada categoría (ROUND(SUM(dp.cantidad * dp.precio_unitario), 2) AS ingresos) y su peso sobre el total usando SUM(ingresos) OVER () (ROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2) AS porcentaje_total). Muestra: categoria, ingresos y porcentaje_total. Ordena por ingresos DESC y categoria ASC.',
        expectedNote:
          'Columnas exactas: categoria, ingresos, porcentaje_total · Requiere OVER (...) · Orden: ingresos DESC, categoria ASC',
        relevantTables: ['detalle_pedidos', 'pedidos', 'productos', 'categorias'],
        starterSql: '-- Paso 1: suma ingresos por categoría en una CTE\n-- Paso 2: divide entre SUM(ingresos) OVER ()\n',
        solutionSql: `WITH ingresos_categoria AS (
  SELECT
    c.nombre AS categoria,
    ROUND(SUM(dp.cantidad * dp.precio_unitario), 2) AS ingresos
  FROM detalle_pedidos dp
  INNER JOIN pedidos p ON dp.pedido_id = p.id
  INNER JOIN productos pr ON dp.producto_id = pr.id
  INNER JOIN categorias c ON pr.categoria_id = c.id
  WHERE p.estado != 'cancelado'
  GROUP BY c.id, c.nombre
)
SELECT
  categoria,
  ingresos,
  ROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2) AS porcentaje_total
FROM ingresos_categoria
ORDER BY ingresos DESC, categoria ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bOVER\\s*\\(', label: 'una función de ventana OVER (...)' },
        ],
        hints: [
          'En la CTE agrupa por c.id, c.nombre filtrando WHERE p.estado != \'cancelado\'.',
          'En el SELECT final usa SUM(ingresos) OVER () como denominador.',
          'Recuerda multiplicar por 100.0 y redondear con ROUND(..., 2).',
        ],
      },
      {
        id: 'ex-32',
        moduleId: 'mod-8-entrevistas',
        order: 32,
        title: 'Tabla pivote de pedidos por país y estado',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Crea un resumen pivote por país usando LEFT JOIN de clientes a pedidos y agregación condicional (SUM(CASE WHEN ... THEN 1 ELSE 0 END)). Muestra para cada pais: entregados (estado = "entregado"), en_proceso (estado IN ("enviado", "pendiente")) y cancelados (estado = "cancelado"). Los países sin pedidos en una columna deben mostrar 0 (no NULL). Ordena por pais ASC.',
        expectedNote:
          'Columnas exactas: pais, entregados, en_proceso, cancelados · Requiere CASE y GROUP BY · Orden: pais ASC',
        relevantTables: ['clientes', 'pedidos'],
        starterSql: '-- Usa LEFT JOIN + SUM(CASE WHEN ... THEN 1 ELSE 0 END)\n',
        solutionSql: `SELECT
  c.pais,
  SUM(CASE WHEN p.estado = 'entregado' THEN 1 ELSE 0 END) AS entregados,
  SUM(CASE WHEN p.estado IN ('enviado', 'pendiente') THEN 1 ELSE 0 END) AS en_proceso,
  SUM(CASE WHEN p.estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados
FROM clientes c
LEFT JOIN pedidos p ON c.id = p.cliente_id
GROUP BY c.pais
ORDER BY c.pais ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bCASE\\b', label: 'expresiones CASE WHEN' },
          { pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' },
        ],
        hints: [
          'Usa ELSE 0 dentro de cada CASE para que los conteos vacíos sean 0 y no NULL.',
          'Agrupa por c.pais y ordena por c.pais ASC.',
        ],
      },
      {
        id: 'ex-33',
        moduleId: 'mod-8-entrevistas',
        order: 33,
        title: 'Días entre compras consecutivas',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Para los pedidos no cancelados (estado != "cancelado"), une pedidos con clientes y usa LAG(p.fecha) OVER (PARTITION BY p.cliente_id ORDER BY p.fecha ASC, p.id ASC) para obtener la fecha del pedido anterior. Conserva únicamente los pedidos con una compra previa (fecha_anterior IS NOT NULL) y calcula dias_entre_pedidos con CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER). Muestra: cliente, fecha_anterior, fecha_actual y dias_entre_pedidos. Ordena por cliente ASC y fecha_actual ASC.',
        expectedNote:
          'Columnas exactas: cliente, fecha_anterior, fecha_actual, dias_entre_pedidos · Requiere LAG() y julianday() · Orden: cliente ASC, fecha_actual ASC',
        relevantTables: ['pedidos', 'clientes'],
        starterSql: '-- Paso 1: obtén fecha_anterior con LAG(p.fecha) OVER (...)\n-- Paso 2: filtra fecha_anterior IS NOT NULL y calcula julianday()\n',
        solutionSql: `WITH pedidos_con_previo AS (
  SELECT
    c.nombre AS cliente,
    LAG(p.fecha) OVER (
      PARTITION BY p.cliente_id
      ORDER BY p.fecha ASC, p.id ASC
    ) AS fecha_anterior,
    p.fecha AS fecha_actual
  FROM pedidos p
  INNER JOIN clientes c ON p.cliente_id = c.id
  WHERE p.estado != 'cancelado'
)
SELECT
  cliente,
  fecha_anterior,
  fecha_actual,
  CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER) AS dias_entre_pedidos
FROM pedidos_con_previo
WHERE fecha_anterior IS NOT NULL
ORDER BY cliente ASC, fecha_actual ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bLAG\\s*\\(', label: 'LAG()' },
          { pattern: '\\bjulianday\\s*\\(', label: 'julianday()' },
        ],
        hints: [
          'Particiona LAG(p.fecha) por p.cliente_id y ordena por p.fecha ASC, p.id ASC.',
          'Filtra WHERE fecha_anterior IS NOT NULL fuera de la CTE.',
          'Convierte la resta de julianday() a entero con CAST(... AS INTEGER).',
        ],
      },
      {
        id: 'ex-34',
        moduleId: 'mod-8-entrevistas',
        order: 34,
        title: 'Productos comprados juntos frecuentemente',
        difficulty: 'avanzado',
        kind: 'select',
        prompt:
          'Análisis de cesta (Market Basket): haz un Self-Join sobre detalle_pedidos (a.pedido_id = b.pedido_id AND a.producto_id < b.producto_id) para obtener pares únicos de productos que aparecieron en el mismo pedido, y únelo con productos dos veces para mostrar sus nombres. Muestra solo los pares comprados juntos en al menos 2 pedidos distintos (HAVING COUNT(DISTINCT a.pedido_id) >= 2): producto_a, producto_b y veces_juntos. Ordena por veces_juntos DESC, producto_a ASC y producto_b ASC.',
        expectedNote:
          'Columnas exactas: producto_a, producto_b, veces_juntos · Requiere JOIN y HAVING · Orden: veces_juntos DESC, producto_a ASC, producto_b ASC',
        relevantTables: ['detalle_pedidos', 'productos'],
        starterSql: '-- Haz Self-Join de detalle_pedidos con a.pedido_id = b.pedido_id AND a.producto_id < b.producto_id\n',
        solutionSql: `SELECT
  pa.nombre AS producto_a,
  pb.nombre AS producto_b,
  COUNT(DISTINCT a.pedido_id) AS veces_juntos
FROM detalle_pedidos a
INNER JOIN detalle_pedidos b
  ON a.pedido_id = b.pedido_id
  AND a.producto_id < b.producto_id
INNER JOIN productos pa ON a.producto_id = pa.id
INNER JOIN productos pb ON b.producto_id = pb.id
GROUP BY a.producto_id, b.producto_id, pa.nombre, pb.nombre
HAVING COUNT(DISTINCT a.pedido_id) >= 2
ORDER BY veces_juntos DESC, producto_a ASC, producto_b ASC;`,
        orderMatters: true,
        checkColumnNames: true,
        requiredPatterns: [
          { pattern: '\\bJOIN\\b', label: 'JOIN' },
          { pattern: '\\bHAVING\\b', label: 'HAVING' },
        ],
        hints: [
          'La condición a.producto_id < b.producto_id evita pares consigo mismo y duplicados invertidos (A,B vs B,A).',
          'Une productos dos veces (pa y pb) para mostrar producto_a y producto_b.',
          'Agrupa por los IDs/nombres y filtra con HAVING COUNT(DISTINCT a.pedido_id) >= 2.',
        ],
      },
    ],
  },
];

export const ALL_EXERCISES: Exercise[] = CURRICULUM.flatMap(
  (mod) => mod.exercises
);

export function getExerciseById(id: string): Exercise | undefined {
  return ALL_EXERCISES.find((ex) => ex.id === id);
}

export function getModuleForExercise(
  exerciseId: string
): CurriculumModule | undefined {
  return CURRICULUM.find((mod) =>
    mod.exercises.some((ex) => ex.id === exerciseId)
  );
}
