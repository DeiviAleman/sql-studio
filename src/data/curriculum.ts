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
      'Aprende a consultar columnas, usar alias legibles, eliminar duplicados, ordenar resultados, calcular expresiones y entender en qué orden lógico procesa SQL cada consulta.',
    theory: [
      {
        title: '¿Qué es SELECT, cómo proyectar columnas y el orden lógico de SQL?',
        paragraphs: [
          'La sentencia SELECT es el punto de partida para leer datos en SQL. En lugar de pedir siempre todas las columnas con *, conviene listar explícitamente solo las que necesitas: tus consultas serán más fáciles de leer, evitarás traer datos sensibles o innecesarios y mejorarás el rendimiento en tablas grandes.',
          'Con la palabra clave AS puedes asignar un alias (nombre temporal) a una columna o a una expresión calculada, como precio * stock AS valor_inventario o ROUND(duracion_seg / 60.0, 2) AS minutos. Los alias solo afectan al nombre de salida y no modifican la tabla original.',
          'Un detalle clave en SQL es que el orden en que escribes las cláusulas NO es el orden en que el motor las ejecuta. Aunque escribes SELECT primero, el motor lee primero FROM (para saber de qué tabla salen las filas), luego aplica WHERE, agrupa con GROUP BY, filtra grupos con HAVING, recién ahí evalúa las expresiones de SELECT, elimina duplicados con DISTINCT, ordena con ORDER BY y finalmente recorta con LIMIT.',
        ],
        syntaxNote:
          '-- Orden de escritura:\nSELECT columna_1 AS alias, ROUND(expresion, 2) AS calculo\nFROM nombre_tabla\nWHERE condicion\nORDER BY calculo DESC\nLIMIT 10;\n\n-- Orden lógico de ejecución:\n-- 1. FROM  2. WHERE  3. GROUP BY  4. HAVING\n-- 5. SELECT  6. DISTINCT  7. ORDER BY  8. LIMIT',
        keyPoints: [
          {
            label: 'SELECT col1, col2',
            detail: 'Proyección explícita: elige solo las columnas necesarias y respeta el orden en que quieres mostrarlas.',
          },
          {
            label: 'AS alias',
            detail: 'Renombra columnas o cálculos. Usa nombres en snake_case sin espacios ni tildes para evitar comillas.',
          },
          {
            label: 'Aritmética y ROUND()',
            detail: 'Puedes operar con +, -, *, /. En SQLite divide entre 10.0 o 60.0 (con decimal) si necesitas resultado flotante.',
          },
          {
            label: 'SELECT *',
            detail: 'Útil únicamente para explorar una tabla pequeña rápidamente; evítalo en informes y código de producción.',
          },
        ],
        commonMistakes: [
          'Intentar usar en WHERE un alias creado en SELECT (no funciona porque WHERE se ejecuta antes que SELECT).',
          'Dividir dos enteros en SQLite esperando decimales (ej. 5 / 2 devuelve 2; debes escribir 5 / 2.0 o 5.0 / 2).',
          'Olvidar la coma entre columnas: SQL interpreta la segunda palabra como un alias de la primera columna en lugar de dar error de sintaxis.',
        ],
        tip: 'Cuando una consulta te dé resultados raros, léela en su orden lógico real (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT). Te ayudará a detectar el fallo en segundos.',
      },
      {
        title: 'DISTINCT, ORDER BY, desempates y paginación con LIMIT / OFFSET',
        paragraphs: [
          'DISTINCT elimina filas exactamente iguales en el resultado final. Es fundamental entender que DISTINCT se aplica a la combinación completa de las columnas listadas en SELECT, no solo a la primera: SELECT DISTINCT pais, ciudad devuelve cada pareja única de país y ciudad.',
          'Por defecto, una base de datos relacional NO garantiza ningún orden al devolver filas. Si necesitas un orden específico, debes escribir siempre ORDER BY. Puedes indicar ASC (ascendente, por defecto) o DESC (descendente), y encadenar varias columnas separadas por comas para romper empates de manera determinista.',
          'LIMIT restringe cuántas filas devuelve la consulta (ideal para rankings como el Top 5). Si además quieres saltar las primeras filas para paginar resultados, puedes añadir OFFSET N (por ejemplo, LIMIT 10 OFFSET 20 devuelve las filas 21 a 30).',
        ],
        syntaxNote:
          'SELECT DISTINCT columna_1, columna_2\nFROM tabla\nORDER BY columna_1 ASC, columna_2 DESC\nLIMIT 5 OFFSET 0;',
        keyPoints: [
          {
            label: 'DISTINCT',
            detail: 'Conserva una sola aparición por cada combinación única de columnas proyectadas en SELECT.',
          },
          {
            label: 'ORDER BY a DESC, b ASC',
            detail: 'El segundo criterio solo se usa cuando dos filas empatan en el primero. Garantiza resultados reproducibles.',
          },
          {
            label: 'LIMIT n',
            detail: 'Recorta el resultado a las primeras n filas después de haber ordenado con ORDER BY.',
          },
          {
            label: 'OFFSET m',
            detail: 'Salta m filas antes de empezar a devolver resultados; se usa junto con LIMIT para paginación.',
          },
        ],
        commonMistakes: [
          'Usar LIMIT sin ORDER BY: obtendrás filas en un orden arbitrario, no necesariamente "las primeras" o "las mayores".',
          'Escribir DISTINCT pensando que es una función como DISTINCT(col): los paréntesis no limitan DISTINCT a una sola columna; sigue aplicando a toda la fila.',
          'Olvidar un criterio de desempate en ORDER BY cuando existen valores repetidos.',
        ],
        tip: 'Para usar un ranking confiable, define siempre al menos una columna secundaria única (como id ASC o nombre ASC) al final de ORDER BY.',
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
      'Domina cómo filtrar filas con precisión usando operadores relacionales, precedencia lógica, rangos BETWEEN, listas IN, comodines LIKE y la lógica especial de NULL.',
    theory: [
      {
        title: 'Operadores de comparación, precedencia lógica, BETWEEN e IN',
        paragraphs: [
          'La cláusula WHERE evalúa una condición booleana fila por fila y conserva únicamente aquellas donde la condición resulta verdadera. Puedes usar los comparadores clásicos: = (igual), != o <> (distinto), <, <=, > y >=.',
          'Cuando combinas varias condiciones con AND, OR y NOT, recuerda la precedencia de operadores: NOT se evalúa primero, luego AND y al final OR. Por eso, siempre que mezcles AND y OR en la misma consulta, agrupa tus condiciones con paréntesis para evitar errores silenciosos.',
          'Para rangos cerrados (mínimo y máximo incluidos), BETWEEN a AND b es mucho más legible que escribir col >= a AND col <= b. Funciona tanto con números como con fechas en formato ISO (YYYY-MM-DD). Para comparar una columna contra una lista fija de valores, IN (...) evita encadenar múltiples OR repetitivos.',
        ],
        syntaxNote:
          "SELECT id, fecha, estado, total\nFROM pedidos\nWHERE (estado = 'entregado' OR estado = 'enviado')\n  AND total BETWEEN 100 AND 600\n  AND cliente_id IN (1, 2, 4, 8);",
        keyPoints: [
          {
            label: 'Precedencia: NOT → AND → OR',
            detail: 'A AND B OR C se interpreta como (A AND B) OR C. Usa paréntesis explícitos siempre que combines AND y OR.',
          },
          {
            label: 'BETWEEN a AND b',
            detail: 'Es inclusivo en ambos extremos (equivale a col >= a AND col <= b). Siempre pon primero el valor menor.',
          },
          {
            label: 'IN (v1, v2, ...)',
            detail: 'Más limpio y mantenible que escribir col = v1 OR col = v2 OR col = v3. Su opuesto es NOT IN.',
          },
          {
            label: 'Fechas en SQLite',
            detail: 'Almacenadas como texto ISO YYYY-MM-DD, se ordenan y comparan cronológicamente sin conversión extra.',
          },
        ],
        commonMistakes: [
          'Mezclar AND y OR sin paréntesis: WHERE activo = 1 AND precio < 50 OR precio > 500 devuelve productos inactivos caros.',
          'Escribir BETWEEN con los límites invertidos (ej. BETWEEN 250 AND 50), lo que siempre devuelve 0 filas.',
          'Usar comillas dobles en lugar de comillas simples para cadenas de texto: en SQL estándar el texto siempre va entre comillas simples \'...\'.',
        ],
        tip: 'Si tienes una lista de más de 2 valores para la misma columna con OR, reemplázala por IN (...): se lee más rápido y reduces el riesgo de olvidarte un paréntesis.',
      },
      {
        title: 'Búsqueda de patrones con LIKE y la lógica trivaluada de NULL',
        paragraphs: [
          'Cuando necesitas buscar coincidencias parciales de texto, el operador LIKE utiliza dos comodines: % representa cero, uno o cualquier número de caracteres; _ (guion bajo) representa exactamente un único carácter. En SQLite, LIKE ignora mayúsculas y minúsculas para caracteres ASCII (a-z), pero sí distingue letras acentuadas.',
          'Por otro lado, NULL es uno de los conceptos más importantes de SQL. No significa cero ni texto vacío (\'\'): representa "valor desconocido o ausente". Como un valor desconocido no puede ser ni igual ni distinto de otro valor, SQL usa lógica trivaluada (VERDADERO, FALSO y DESCONOCIDO).',
          'Por esta razón, cualquier comparación normal con NULL (= NULL, != NULL, < NULL) devuelve DESCONOCIDO, y WHERE solo deja pasar filas que evalúan a VERDADERO. Para filtrar nulos debes usar obligatoriamente IS NULL o IS NOT NULL.',
        ],
        syntaxNote:
          "-- Patrones con LIKE:\nWHERE email LIKE '%.es'          -- termina en .es\nWHERE nombre LIKE 'M%'           -- empieza por M\nWHERE codigo LIKE 'I__'          -- I seguida de 2 caracteres\n\n-- Valores ausentes:\nWHERE telefono IS NULL\nWHERE comentario IS NOT NULL;",
        keyPoints: [
          {
            label: '% (porcentaje)',
            detail: 'Coincide con cualquier secuencia de 0 o más caracteres (antes, en medio o después del texto buscado).',
          },
          {
            label: '_ (guion bajo)',
            detail: 'Coincide con exactamente 1 carácter. Útil para códigos de longitud fija como \'A_2\'.',
          },
          {
            label: 'IS NULL / IS NOT NULL',
            detail: 'Única forma correcta de preguntar si una columna carece de valor o sí lo tiene.',
          },
          {
            label: 'NULL vs cadena vacía',
            detail: "'' es un texto de longitud 0 (sí existe valor); NULL es ausencia total de información.",
          },
        ],
        commonMistakes: [
          'Escribir WHERE telefono = NULL o WHERE telefono != NULL (siempre devuelven 0 filas sin lanzar error).',
          'Escribir WHERE col LIKE \'texto\' sin comodines % o _: equivale a col = \'texto\' y no encuentra subcadenas.',
          'Olvidar que != \'valor\' también excluye las filas donde la columna vale NULL.',
        ],
        tip: 'Si filtrando con WHERE estado != \'cancelado\' quieres conservar además los valores NULL, usa COALESCE(estado, \'\') != \'cancelado\' o añade OR estado IS NULL.',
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
      'Aprende a transformar filas detalladas en indicadores clave (KPIs) con funciones de agregación, agrupar dimensiones correctamente y filtrar grupos con HAVING.',
    theory: [
      {
        title: 'Funciones de agregación y reglas de GROUP BY',
        paragraphs: [
          'Las funciones de agregación resumen muchas filas en un solo valor: COUNT() cuenta registros, SUM() suma números, AVG() calcula el promedio aritmético, MIN() halla el mínimo y MAX() el máximo. Todas ellas ignoran automáticamente los valores NULL, excepto COUNT(*), que cuenta filas completas aunque tengan columnas nulas.',
          'Si escribes una función de agregación sin GROUP BY, toda la tabla se trata como un único grupo y el resultado tendrá siempre 1 fila. Cuando añades GROUP BY columna, SQL forma un cubo/grupo por cada valor distinto de esa columna y calcula los agregados dentro de cada grupo.',
          'Una regla fundamental de SQL estándar es que toda columna incluida en SELECT que NO esté dentro de una función agregada debe aparecer también en GROUP BY. Aunque SQLite es permisivo y no siempre lanza error si la omites, respetar esa regla evita resultados aleatorios y hace que tus consultas funcionen igual en PostgreSQL, MySQL o SQL Server.',
        ],
        syntaxNote:
          'SELECT\n  departamento,\n  COUNT(*) AS total_filas,\n  COUNT(jefe_id) AS con_jefe,\n  ROUND(AVG(salario), 2) AS salario_promedio\nFROM empleados\nGROUP BY departamento\nORDER BY salario_promedio DESC;',
        keyPoints: [
          {
            label: 'COUNT(*)',
            detail: 'Cuenta todas las filas del grupo, incluyendo las que contienen valores NULL.',
          },
          {
            label: 'COUNT(col) y COUNT(DISTINCT col)',
            detail: 'COUNT(col) ignora los NULL; COUNT(DISTINCT col) cuenta cuántos valores únicos no nulos existen.',
          },
          {
            label: 'AVG() con NULL',
            detail: 'Divide la suma solo entre los valores NO nulos (no los trata como 0). Si necesitas tratarlos como 0, usa AVG(COALESCE(col, 0)).',
          },
          {
            label: 'Regla de oro de GROUP BY',
            detail: 'Toda columna no agregada en SELECT debe figurar en GROUP BY para garantizar resultados deterministas.',
          },
        ],
        commonMistakes: [
          'Usar COUNT(columna_con_nulos) cuando realmente querías contar todas las filas con COUNT(*).',
          'Incluir columnas de detalle (como nombre o fecha) en SELECT junto a SUM() sin agrupar por ellas.',
          'Confundir el promedio global con el promedio de promedios: AVG de los promedios por grupo no equivale al AVG real si los grupos tienen distinto tamaño.',
        ],
        tip: 'En análisis de negocio, cuando necesites comparar métricas con 2 decimales, envuelve SUM() y AVG() en ROUND(..., 2) para evitar artefactos binarios de punto flotante como 149.99999999999997.',
      },
      {
        title: 'WHERE vs HAVING: cuándo filtrar filas y cuándo filtrar grupos',
        paragraphs: [
          'Una de las preguntas más habituales al aprender SQL es por qué no puedes escribir WHERE COUNT(*) > 1. La respuesta está en el orden lógico: WHERE se ejecuta ANTES de agrupar, cuando todavía existen filas individuales y los contadores o promedios por grupo aún no se han calculado.',
          'HAVING existe precisamente para filtrar GRUPOS ya formados, DESPUÉS de ejecutar GROUP BY. Dentro de HAVING sí puedes usar COUNT(), SUM(), AVG(), MIN() y MAX().',
          'Ambas cláusulas pueden —y suelen— convivir en la misma consulta: primero usas WHERE para descartar filas que no te interesan (por ejemplo, pedidos cancelados), luego agrupas las filas válidas con GROUP BY, y finalmente usas HAVING para quedarte solo con los grupos que superen un umbral (por ejemplo, más de 2 pedidos o ingresos > 500).',
        ],
        syntaxNote:
          "SELECT\n  cliente_id,\n  COUNT(*) AS pedidos_validos,\n  ROUND(SUM(total), 2) AS gasto\nFROM pedidos\nWHERE estado != 'cancelado'   -- 1. Filtra filas ANTES de agrupar\nGROUP BY cliente_id           -- 2. Forma los grupos\nHAVING COUNT(*) >= 2          -- 3. Filtra grupos DESPUÉS de agrupar\nORDER BY gasto DESC;",
        keyPoints: [
          {
            label: 'WHERE',
            detail: 'Actúa sobre filas individuales, antes de GROUP BY. No admite funciones agregadas. Es más rápido porque reduce datos antes de agrupar.',
          },
          {
            label: 'HAVING',
            detail: 'Actúa sobre grupos completos, después de GROUP BY. Sí admite COUNT(), SUM(), AVG(), MIN(), MAX().',
          },
          {
            label: 'Uso combinado',
            detail: 'Filtra todo lo que puedas en WHERE (estados, rangos de fecha) y deja en HAVING solo condiciones sobre agregados.',
          },
        ],
        commonMistakes: [
          'Poner filtros de fila (como estado = \'entregado\') dentro de HAVING en lugar de WHERE: empeora la legibilidad y el rendimiento.',
          'Intentar usar COUNT(*), SUM() o AVG() dentro de WHERE.',
          'Usar HAVING sin haber entendido primero qué columna define el grano del GROUP BY.',
        ],
        tip: 'Pregúntate siempre: "¿esta condición habla de una sola fila o de un grupo de filas?". Si es de una sola fila → WHERE. Si es de un grupo/resumen → HAVING.',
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
      'Aprende a conectar tablas normalizadas mediante llaves primarias y foráneas, dominar INNER JOIN vs LEFT JOIN, detectar registros sin actividad y modelar jerarquías con Self-Join.',
    theory: [
      {
        title: 'Modelo relacional, INNER JOIN y encadenamiento de tablas',
        paragraphs: [
          'Las bases de datos relacionales dividen la información en tablas separadas para evitar duplicaciones (normalización). Por ejemplo, el nombre del cliente vive solo en clientes y cada fila de pedidos guarda únicamente cliente_id (llave foránea, FK) apuntando a clientes.id (llave primaria, PK).',
          'INNER JOIN cruza dos tablas y devuelve únicamente las parejas de filas que cumplen la condición ON en AMBAS tablas. Si una fila de la tabla izquierda no tiene coincidencia en la derecha (o viceversa), queda excluida del resultado.',
          'Puedes encadenar tantos JOIN como necesites para recorrer todo el modelo (por ejemplo: pedidos → clientes → detalle_pedidos → productos). Usa siempre alias cortos y consistentes (p, c, dp, pr) y califica tus columnas con el alias (p.id, c.nombre) para evitar el error "ambiguous column name".',
        ],
        syntaxNote:
          'SELECT\n  p.id AS pedido_id,\n  c.nombre AS cliente,\n  pr.nombre AS producto,\n  dp.cantidad\nFROM pedidos p\nINNER JOIN clientes c ON p.cliente_id = c.id\nINNER JOIN detalle_pedidos dp ON p.id = dp.pedido_id\nINNER JOIN productos pr ON dp.producto_id = pr.id;',
        keyPoints: [
          {
            label: 'PK y FK',
            detail: 'La llave primaria (PK) identifica de forma única cada fila; la foránea (FK) conecta una tabla con la PK de otra.',
          },
          {
            label: 'INNER JOIN',
            detail: 'Devuelve la intersección: solo filas que encuentran coincidencia en ambos lados de ON.',
          },
          {
            label: 'Riesgo de duplicación (fan-out)',
            detail: 'Al unir una tabla 1 (pedidos) con una N (detalle_pedidos), cada pedido se repite tantas veces como líneas tenga. Cuida esto antes de hacer SUM(p.total).',
          },
          {
            label: 'Alias de tabla',
            detail: 'Hacen el SQL más corto y evitan ambigüedad en columnas compartidas como id, nombre o fecha.',
          },
        ],
        commonMistakes: [
          'Olvidar la condición ON (o escribir mal la columna), generando un producto cartesiano gigante.',
          'Hacer SUM(p.total) después de unir pedidos con detalle_pedidos: si un pedido tiene 3 productos, su total se sumará 3 veces.',
          'Confundir las columnas de enlace (por ejemplo unir p.id = c.id en lugar de p.cliente_id = c.id).',
        ],
        tip: 'Antes de sumar dinero tras varios JOIN, identifica el grano de la tabla resultante: "¿qué representa exactamente una fila aquí?" (un pedido, una línea de pedido, una reseña...).',
      },
      {
        title: 'LEFT JOIN, patrón Anti-Join y Self-Join para jerarquías',
        paragraphs: [
          'LEFT JOIN (o LEFT OUTER JOIN) conserva TODAS las filas de la tabla izquierda, aunque no tengan ninguna coincidencia en la tabla derecha. Para las filas sin coincidencia, SQL rellena todas las columnas de la tabla derecha con NULL.',
          'Ese comportamiento da lugar al patrón clásico "Anti-Join" para encontrar elementos sin actividad (clientes sin pedidos, productos nunca vendidos, pacientes sin citas): haces un LEFT JOIN y luego filtras WHERE tabla_derecha.id IS NULL.',
          'Una trampa muy común al usar LEFT JOIN es filtrar columnas de la tabla derecha dentro de WHERE (por ejemplo WHERE p.estado = \'entregado\'). Eso convierte tu LEFT JOIN en un INNER JOIN silencioso porque descarta las filas donde p es NULL. Si quieres conservarlas, pon ese filtro dentro de la cláusula ON.',
          'Por último, un Self-Join ocurre cuando una tabla se une consigo misma usando dos alias distintos (por ejemplo empleados e y empleados j). Es la forma estándar de leer organigramas, relaciones de mentoría o dependencias padre-hijo.',
        ],
        syntaxNote:
          "-- Patrón Anti-Join (clientes sin pedidos):\nSELECT c.nombre\nFROM clientes c\nLEFT JOIN pedidos p ON c.id = p.cliente_id\nWHERE p.id IS NULL;\n\n-- Filtro correcto en ON para conservar filas sin coincidencia:\nSELECT c.nombre, COUNT(p.id) AS entregados\nFROM clientes c\nLEFT JOIN pedidos p\n  ON c.id = p.cliente_id AND p.estado = 'entregado'\nGROUP BY c.id, c.nombre;",
        keyPoints: [
          {
            label: 'LEFT JOIN',
            detail: 'Mantiene el 100% de la tabla izquierda y completa con NULL cuando la derecha no tiene match.',
          },
          {
            label: 'Anti-Join (IS NULL)',
            detail: 'LEFT JOIN ... WHERE derecha.id IS NULL es la forma idiomática y clara de detectar ausencias.',
          },
          {
            label: 'ON vs WHERE en LEFT JOIN',
            detail: 'En la tabla derecha, filtrar en ON conserva los ceros/NULL; filtrar en WHERE los elimina.',
          },
          {
            label: 'Self-Join',
            detail: 'Une una tabla consigo misma con dos alias (e, j) y usa LEFT JOIN para no perder el nodo raíz (jefe_id IS NULL).',
          },
        ],
        commonMistakes: [
          'Usar COUNT(*) tras un LEFT JOIN para contar registros relacionados: devolverá 1 incluso cuando no hubo coincidencia. Debes usar COUNT(derecha.id).',
          'Hacer INNER JOIN en un Self-Join de jerarquía, perdiendo al director general/raíz que tiene jefe_id = NULL.',
          'Mover accidentalmente un filtro de la tabla derecha al WHERE y perder todos los registros con 0 actividad.',
        ],
        tip: 'Siempre que uses LEFT JOIN + GROUP BY para contar hijos, escribe COUNT(tabla_derecha.id), nunca COUNT(*).',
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
      'Resuelve preguntas en varios pasos con subconsultas, clasifica datos dinámicamente con CASE WHEN, limpia nulos con COALESCE y extrae fechas con strftime.',
    theory: [
      {
        title: 'Tipos de subconsultas y la trampa de NOT IN con NULL',
        paragraphs: [
          'Una subconsulta es un SELECT anidado dentro de otra consulta. Según qué devuelve y dónde se coloca, existen cuatro usos principales: subconsulta escalar (1 fila, 1 columna; se compara con =, >, <), subconsulta de lista (varias filas, 1 columna; se usa con IN / NOT IN), subconsulta correlacionada (suele usarse con EXISTS / NOT EXISTS) y tabla derivada (en el FROM).',
          'EXISTS y NOT EXISTS comprueban únicamente si la subconsulta devuelve al menos una fila. Suelen ser más seguros que NOT IN porque NO se rompen cuando existen valores NULL en la lista.',
          'Atención a la famosa trampa de NOT IN: si la subconsulta interna devuelve aunque sea un solo NULL (por ejemplo, una llave foránea opcional sin valor), la condición x NOT IN (1, 2, NULL) evalúa a DESCONOCIDO para todas las filas y la consulta devuelve 0 resultados. Siempre añade WHERE col IS NOT NULL dentro del NOT IN o prefiere NOT EXISTS.',
        ],
        syntaxNote:
          '-- 1. Escalar (compara contra un único valor):\nWHERE precio > (SELECT AVG(precio) FROM productos)\n\n-- 2. Lista segura con NOT IN:\nWHERE id NOT IN (\n  SELECT producto_id FROM detalle_pedidos WHERE producto_id IS NOT NULL\n)\n\n-- 3. Equivalente seguro con NOT EXISTS:\nWHERE NOT EXISTS (\n  SELECT 1 FROM detalle_pedidos dp WHERE dp.producto_id = p.id\n);',
        keyPoints: [
          {
            label: 'Escalar',
            detail: 'Devuelve exactamente 1 fila y 1 columna. Ideal para comparar contra AVG, MAX o MIN.',
          },
          {
            label: 'IN / NOT IN',
            detail: 'Compara contra una lista de valores. Filtra nulos en el subquery al usar NOT IN.',
          },
          {
            label: 'EXISTS / NOT EXISTS',
            detail: 'Evalúa existencia booleana y se detiene al encontrar la primera coincidencia; inmune a la trampa de NULL.',
          },
          {
            label: 'Subconsulta en FROM',
            detail: 'Permite tratar el resultado de un SELECT como tabla temporal (aunque para legibilidad suelen preferirse las CTEs con WITH).',
          },
        ],
        commonMistakes: [
          'Hacer WHERE valor > (SELECT col FROM ...) cuando la subconsulta puede devolver más de 1 fila.',
          'Usar NOT IN sobre una columna que contiene NULL y sorprenderse al recibir una tabla vacía.',
          'Anidar demasiadas subconsultas dentro de subconsultas haciendo el código difícil de mantener (usa WITH en su lugar).',
        ],
        tip: 'Cuando dudes entre NOT IN y NOT EXISTS para comprobar ausencias, acostúmbrate a usar NOT EXISTS o LEFT JOIN ... IS NULL: nunca fallan por culpa de un NULL.',
      },
      {
        title: 'CASE WHEN, COALESCE, NULLIF y manipulación de fechas/texto',
        paragraphs: [
          'CASE WHEN es la estructura condicional (if / else if / else) de SQL. Evalúa cada condición WHEN de arriba hacia abajo y devuelve el resultado de la PRIMERA que sea verdadera. Si ninguna coincide, devuelve el valor de ELSE (o NULL si omites ELSE).',
          'COALESCE(a, b, c) recorre sus argumentos y devuelve el primero que NO sea NULL; es ideal para mostrar valores legibles en pantalla (\'Sin teléfono\', 0). Su complemento es NULLIF(a, b), que devuelve NULL si a = b (excelente para prevenir divisiones por cero: total / NULLIF(divisor, 0)).',
          'En SQLite, las fechas se manipulan principalmente con strftime(formato, fecha): \'%Y\' extrae el año, \'%Y-%m\' año y mes, \'%m\' el mes y \'%w\' el día de la semana (0 = domingo). Para texto dispones de LOWER(), UPPER(), TRIM(), LENGTH() y concatenación con ||.',
        ],
        syntaxNote:
          "SELECT\n  nombre,\n  CASE\n    WHEN precio < 60 THEN 'Económico'\n    WHEN precio <= 250 THEN 'Medio'\n    ELSE 'Premium'\n  END AS gama,\n  COALESCE(telefono, 'No registrado') AS contacto,\n  strftime('%Y-%m', fecha_registro) AS cohorte\nFROM tabla;",
        keyPoints: [
          {
            label: 'CASE WHEN (cortocircuito)',
            detail: 'Se detiene en la primera condición verdadera. Ordena tus rangos de menor a mayor o de mayor a menor sin solapamientos.',
          },
          {
            label: 'COALESCE(col, defecto)',
            detail: 'Sustituye NULL por un valor por defecto del mismo tipo. Acepta 2 o más argumentos.',
          },
          {
            label: 'NULLIF(x, 0)',
            detail: 'Convierte 0 en NULL para evitar errores o resultados infinitos en divisiones.',
          },
          {
            label: "strftime('%Y-%m', fecha)",
            detail: 'Devuelve texto formateado (ej. \'2025-03\'). Muy útil para agrupar métricas mensuales.',
          },
        ],
        commonMistakes: [
          'Olvidar la palabra END al cerrar un CASE WHEN.',
          'Omitir ELSE cuando necesitas 0 o una etiqueta explícita, obteniendo NULL inesperados.',
          'Escribir las condiciones de CASE en orden incorrecto (por ejemplo, WHEN precio < 500 antes de WHEN precio < 60: el caso < 60 nunca se alcanzaría).',
        ],
        tip: 'También puedes usar CASE WHEN dentro de SUM() o COUNT() para contar varias categorías en una sola pasada por la tabla (pivote condicional).',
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
      'Estructura análisis complejos en pasos claros con CTEs (WITH) y domina las funciones de ventana OVER (PARTITION BY ... ORDER BY ...) para rankings, acumulados y comparaciones.',
    theory: [
      {
        title: 'Expresiones de tabla común (CTE / WITH) para pensar por capas',
        paragraphs: [
          'Una CTE (Common Table Expression) define un conjunto de resultados temporal con nombre justo antes de la consulta principal usando WITH nombre AS (...). Puedes encadenar varias CTEs separándolas con comas, de modo que la segunda pueda leer a la primera.',
          'A diferencia de anidar subconsultas dentro de FROM o WHERE (que se leen "de adentro hacia afuera"), las CTEs se leen de arriba hacia abajo como un pipeline de transformación de datos: Paso 1 limpias/filtras, Paso 2 agregas, Paso 3 rankeas o cruzas con dimensiones.',
          'En SQLite y la mayoría de motores modernos, además de mejorar muchísimo la legibilidad, una CTE evita repetir exactamente la misma subconsulta si necesitas referenciarla dos veces (por ejemplo, comparar cada fila contra una tabla agregada).',
        ],
        syntaxNote:
          'WITH paso_1 AS (\n  SELECT entidad_id, COUNT(*) AS cantidad, SUM(valor) AS total\n  FROM tabla\n  GROUP BY entidad_id\n),\npaso_2 AS (\n  SELECT *, ROUND(total / cantidad, 2) AS ticket_medio\n  FROM paso_1\n)\nSELECT * FROM paso_2 WHERE total > 500 ORDER BY total DESC;',
        keyPoints: [
          {
            label: 'WITH cte1 AS (...), cte2 AS (...)',
            detail: 'Solo se escribe la palabra WITH una vez al principio; las siguientes CTEs se separan únicamente con coma.',
          },
          {
            label: 'Alcance temporal',
            detail: 'Una CTE existe únicamente durante esa única sentencia SQL; no crea ni modifica tablas en la base de datos.',
          },
          {
            label: 'Modularidad',
            detail: 'Cada CTE resuelve una responsabilidad concreta (filtrar, agregar, rankear), facilitando depurar paso a paso.',
          },
        ],
        commonMistakes: [
          'Repetir la palabra WITH delante de la segunda CTE (error de sintaxis: usa solo una coma).',
          'Olvidar la coma entre dos CTEs consecutivas.',
          'Poner un punto y coma (;) al final de la CTE antes del SELECT principal.',
        ],
        tip: 'Cuando te atasques en un problema difícil, construye primero la CTE más simple, ejecútala sola con SELECT * FROM cte LIMIT 10 para validar visualmente el grano, y luego añade la siguiente capa.',
      },
      {
        title: 'Funciones de ventana: OVER, PARTITION BY y rankings',
        paragraphs: [
          'Mientras GROUP BY colapsa varias filas en una sola fila de resumen, una función de ventana calcula un valor relacionado a través de un conjunto de filas ("ventana") SIN perder ni agrupar las filas originales.',
          'La cláusula OVER () define qué filas ve cada cálculo: PARTITION BY divide las filas en grupos independientes (como un GROUP BY virtual), y ORDER BY define el orden dentro de cada partición. Si dejas OVER () vacío, la ventana abarca toda la tabla resultante.',
          'Las tres funciones de ranking se diferencian únicamente en cómo manejan los empates (supón dos valores empatados en 100 seguidos de un 90): ROW_NUMBER() asigna 1, 2, 3 (sin empates); RANK() asigna 1, 1, 3 (deja un hueco); DENSE_RANK() asigna 1, 1, 2 (sin huecos).',
          'También puedes convertir agregados clásicos en funciones de ventana: SUM(x) OVER (ORDER BY mes) produce un acumulado histórico (running total), y SUM(x) OVER () te da el gran total en cada fila para calcular porcentajes de participación.',
        ],
        syntaxNote:
          'SELECT\n  grupo,\n  nombre,\n  valor,\n  ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY valor DESC) AS row_num,\n  RANK()       OVER (PARTITION BY grupo ORDER BY valor DESC) AS rnk,\n  DENSE_RANK() OVER (PARTITION BY grupo ORDER BY valor DESC) AS dense_rnk,\n  SUM(valor)   OVER (PARTITION BY grupo ORDER BY fecha ASC)  AS acumulado\nFROM tabla;',
        keyPoints: [
          {
            label: 'ROW_NUMBER()',
            detail: 'Siempre asigna números consecutivos únicos (1, 2, 3, 4). Ideal para quedarte con 1 fila exacta por grupo.',
          },
          {
            label: 'RANK()',
            detail: 'Empates reciben el mismo puesto y el siguiente número salta (1, 1, 3).',
          },
          {
            label: 'DENSE_RANK()',
            detail: 'Empates reciben el mismo puesto sin dejar huecos (1, 1, 2). Es la preferida para "Top N valores distintos".',
          },
          {
            label: 'SUM() OVER (ORDER BY ...)',
            detail: 'Calcula el acumulado progresivo (running total) fila a fila siguiendo el orden indicado.',
          },
        ],
        commonMistakes: [
          'Intentar filtrar el resultado de una función de ventana en WHERE (ej. WHERE ROW_NUMBER() OVER (...) = 1): no es válido porque WHERE se ejecuta antes que SELECT. Debes envolverlo en una CTE y filtrar afuera.',
          'Olvidar un criterio de desempate en ORDER BY al usar SUM() OVER (ORDER BY ...): las filas empatadas se acumulan todas de golpe en el mismo paso.',
          'Confundir PARTITION BY con GROUP BY y olvidar que la ventana conserva todas las filas.',
        ],
        tip: 'Piensa en el orden de ejecución: las funciones de ventana se calculan en el paso de SELECT (después de WHERE, GROUP BY y HAVING), justo antes de ORDER BY y LIMIT.',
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
      'Aprende a insertar, actualizar y eliminar registros de forma segura respetando restricciones de integridad (PK, UNIQUE, NOT NULL, FK) y usando protocolos de prevención de errores.',
    theory: [
      {
        title: 'INSERT INTO e integridad referencial (PK, UNIQUE, FK)',
        paragraphs: [
          'Las sentencias DML (Data Manipulation Language) modifican los datos almacenados en las tablas. INSERT INTO crea una o varias filas nuevas. Aunque SQL permite omitir la lista de columnas si pasas todos los valores en orden exacto, listar siempre las columnas explícitamente evita fallos silenciosos si el esquema cambia en el futuro.',
          'Antes de aceptar un INSERT, la base de datos verifica todas las restricciones definidas en el esquema: PRIMARY KEY (no duplicado ni NULL), UNIQUE (sin duplicados), NOT NULL (valor obligatorio) y FOREIGN KEY (el ID referenciado debe existir en la tabla padre cuando PRAGMA foreign_keys = ON está activo).',
          'También puedes insertar varias filas en una sola sentencia separando cada tupla (...) con comas, o cargar datos derivados de otra consulta usando INSERT INTO destino (col1, col2) SELECT col1, col2 FROM origen WHERE ...',
        ],
        syntaxNote:
          "-- Inserción explícita (recomendada):\nINSERT INTO tabla (id, nombre, email, estado)\nVALUES (101, 'Ejemplo', 'ejemplo@correo.es', 1);\n\n-- Inserción múltiple:\nINSERT INTO tabla (id, nombre, estado)\nVALUES\n  (102, 'Item A', 1),\n  (103, 'Item B', 0);",
        keyPoints: [
          {
            label: 'Lista explícita de columnas',
            detail: 'Garantiza que cada valor entre en la columna correcta aunque el orden del esquema cambie.',
          },
          {
            label: 'Restricción UNIQUE / PK',
            detail: 'Si intentas insertar un id o email ya existente, SQLite cancela la operación con UNIQUE constraint failed.',
          },
          {
            label: 'FOREIGN KEY',
            detail: 'Impide crear "registros huérfanos" que apunten a un cliente, producto o médico inexistente.',
          },
        ],
        commonMistakes: [
          'Confundir el número de columnas con el número de valores dentro de VALUES (...).',
          'Intentar insertar un id ya ocupado en tablas donde las filas llegan hasta id = 100 (el siguiente libre es 101).',
          'Olvidar comillas simples alrededor de textos o fechas ISO.',
        ],
        tip: 'En este laboratorio cada ejecución parte de una copia limpia en memoria, así que puedes experimentar libremente con INSERT, UPDATE y DELETE sin miedo a estropear los datos.',
      },
      {
        title: 'UPDATE y DELETE seguros: protocolo de trabajo y transacciones',
        paragraphs: [
          'UPDATE modifica el valor de una o más columnas en las filas que cumplen WHERE, y DELETE FROM elimina esas filas. El peligro número uno en bases de datos reales es ejecutar cualquiera de estas dos sentencias sin WHERE (o con un WHERE equivocado): UPDATE y DELETE afectarán silenciosamente a TODA la tabla sin pedir confirmación.',
          'En equipos profesionales se sigue un protocolo estricto: 1) Escribe primero un SELECT con el mismo FROM y WHERE para ver exactamente qué filas y cuántas vas a tocar; 2) Si trabajas sobre una BD real, envuelve el cambio en una transacción (BEGIN TRANSACTION; ... verifica con SELECT ... COMMIT; o deshaz con ROLLBACK;).',
          'Cuando actualices valores numéricos derivados (como subir un 10% o aplicar un descuento del 10%), puedes referenciar la misma columna en el lado derecho del SET: precio = ROUND(precio * 0.9, 2). SQL lee el valor antiguo antes de escribir el nuevo.',
        ],
        syntaxNote:
          "-- Paso 1: comprobar SIEMPRE antes con SELECT\nSELECT id, nombre, precio FROM productos WHERE categoria_id = 2;\n\n-- Paso 2: ejecutar dentro de transacción en entornos reales\nUPDATE productos\nSET precio = ROUND(precio * 0.9, 2)\nWHERE categoria_id = 2;\n\nDELETE FROM resenas\nWHERE calificacion = 1;",
        keyPoints: [
          {
            label: 'UPDATE tabla SET col = ... WHERE ...',
            detail: 'Puedes actualizar varias columnas a la vez separándolas con coma en la cláusula SET.',
          },
          {
            label: 'DELETE FROM tabla WHERE ...',
            detail: 'Elimina filas completas (no columnas individuales). Para vaciar un campo puntual usa UPDATE ... SET col = NULL.',
          },
          {
            label: 'Transacciones (ACID)',
            detail: 'BEGIN / COMMIT / ROLLBACK te permiten probar cambios y revertirlos por completo si el resultado no era el esperado.',
          },
          {
            label: 'Integridad al borrar',
            detail: 'Si otra tabla tiene una FK apuntando a una fila, SQLite bloqueará el DELETE para proteger la consistencia.',
          },
        ],
        commonMistakes: [
          'Ejecutar UPDATE o DELETE olvidando la cláusula WHERE.',
          'Usar DELETE FROM cuando solo querías cambiar un estado a inactivo (soft delete: UPDATE ... SET activo = 0).',
          'Escribir AND en lugar de = entre columnas en el SET (en SET las asignaciones se separan con comas, nunca con AND).',
        ],
        tip: 'Muchos sistemas reales evitan DELETE físico en datos críticos (pedidos, facturas, pacientes) y usan "borrado lógico" con una columna activo = 0 o eliminado_en para conservar el historial.',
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
      'Aplica los patrones que más aparecen en entrevistas reales de Backend, Data Analyst y Data Engineering: Top-N por grupo, variación MoM con LAG, participación porcentual, pivotes, retención y pares.',
    theory: [
      {
        title: 'Estrategia de entrevista, Top-N, variaciones LAG y % del total',
        paragraphs: [
          'En una entrevista técnica no solo evalúan si llegas al resultado final, sino cómo razonas. Antes de teclear: 1) confirma el grano de cada tabla (¿una fila es un pedido o una línea?); 2) aclara casos borde (¿incluimos cancelados?, ¿cómo tratamos empates?, ¿qué hacer con NULL?); 3) divide el problema en pasos pequeños usando CTEs (WITH).',
          'El patrón Top-N por grupo (clásico estilo LeetCode #185) se resuelve con una CTE que calcula DENSE_RANK() (o ROW_NUMBER() si no quieres empates) particionado por el grupo y ordenado por la métrica DESC; luego el SELECT externo filtra WHERE ranking <= N.',
          'Para métricas temporales (MoM = mes contra mes, YoY = año contra año), primero agrega los valores por periodo en una CTE y luego usa LAG(metrica) OVER (ORDER BY periodo ASC) para traer la fila anterior a la misma línea. Al calcular el porcentaje, multiplica siempre por 100.0 (no 100) para evitar división entera en SQLite: (actual - anterior) * 100.0 / anterior.',
          'De forma similar, la participación porcentual (% del total) divide el valor de cada fila o grupo entre SUM(valor) OVER (), sin necesidad de hacer una subconsulta extra ni un CROSS JOIN.',
        ],
        syntaxNote:
          "-- 1. Variación MoM con LAG():\nROUND((actual - LAG(actual) OVER (ORDER BY mes)) * 100.0\n      / LAG(actual) OVER (ORDER BY mes), 2) AS variacion_pct\n\n-- 2. Participación sobre el total:\nROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2) AS porcentaje_total;",
        keyPoints: [
          {
            label: 'Top-N por grupo',
            detail: 'CTE + DENSE_RANK() / ROW_NUMBER() + WHERE ranking <= N. El patrón #1 de entrevistas SQL.',
          },
          {
            label: 'LAG() / LEAD()',
            detail: 'LAG lee la fila anterior y LEAD la fila siguiente dentro de una partición ordenada. Devuelven NULL en los extremos.',
          },
          {
            label: 'División flotante (100.0)',
            detail: 'En SQLite e int-based engines, 3 / 4 = 0. Escribir 3 * 100.0 / 4 produce 75.0.',
          },
          {
            label: 'SUM(x) OVER ()',
            detail: 'Calcula el gran total sobre todo el resultado para obtener cuotas porcentuales en un solo paso.',
          },
        ],
        commonMistakes: [
          'Intentar aplicar LAG() antes de haber agregado los datos al nivel mensual (compararías pedidos sueltos en vez de meses completos).',
          'Usar ROW_NUMBER() cuando el enunciado pide manejar empates en el Top-N (debes usar DENSE_RANK()).',
          'Dividir entre 0 o entre valores sin NULLIF cuando un periodo o grupo puede valer 0.',
        ],
        tip: 'Si un periodo no tiene actividad en el historial real, recuerda preguntar en la entrevista si debes rellenar huecos (calendario auxiliar) o comparar contra el periodo previo con datos.',
      },
      {
        title: 'Pivotes condicionales, fechas con julianday y análisis de pares',
        paragraphs: [
          'Muchos informes piden convertir valores de fila en columnas (por ejemplo, una fila por país y columnas separadas para entregados, en_proceso y cancelados). Aunque SQLite no tiene PIVOT nativo, la técnica universal que funciona en cualquier motor SQL es la agregación condicional: SUM(CASE WHEN condicion THEN 1 ELSE 0 END). Recuerda usar LEFT JOIN y poner ELSE 0 para que las categorías vacías devuelvan 0 y no NULL.',
          'Para métricas de retención o frecuencia (días entre compras consecutivas, tiempo desde el registro hasta la primera compra), combina LAG(fecha) con julianday(fecha_actual) - julianday(fecha_anterior) y convierte a entero con CAST(... AS INTEGER).',
          'Por último, el análisis de cesta o pares frecuentes (Market Basket / Co-listening / Comorbilidades) se resuelve con un Self-Join sobre la tabla de eventos (mismo pedido, usuario o cita) añadiendo la condición clave a.item_id < b.item_id. El operador estricto < hace dos cosas a la vez: impide emparejar un elemento consigo mismo (A, A) y evita duplicar el espejo (A, B) y (B, A).',
        ],
        syntaxNote:
          "-- Pivote condicional (0 en lugar de NULL):\nSUM(CASE WHEN estado = 'entregado' THEN 1 ELSE 0 END) AS entregados\n\n-- Diferencia de días en SQLite:\nCAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER) AS dias\n\n-- Pares únicos (sin espejos ni autopares):\nFROM tabla a\nINNER JOIN tabla b\n  ON a.grupo_id = b.grupo_id AND a.item_id < b.item_id;",
        keyPoints: [
          {
            label: 'SUM(CASE WHEN ... THEN 1 ELSE 0 END)',
            detail: 'Pivote portable entre SQLite, Postgres, MySQL y BigQuery. Siempre incluye ELSE 0.',
          },
          {
            label: 'julianday()',
            detail: 'Convierte fechas ISO en número de días julianos continuos; su resta devuelve días exactos.',
          },
          {
            label: 'a.item_id < b.item_id',
            detail: 'Elimina autopares (A, A) y pares reflejados (B, A) en un Self-Join de co-ocurrencia.',
          },
          {
            label: 'COUNT(DISTINCT a.grupo_id)',
            detail: 'Evita inflar el conteo de pares si un mismo pedido/usuario repitió el mismo artículo.',
          },
        ],
        commonMistakes: [
          'Usar a.item_id != b.item_id en lugar de <: contarás cada par dos veces, como (A, B) y como (B, A).',
          'Omitir ELSE 0 dentro del CASE cuando usas SUM() sobre un LEFT JOIN, generando NULL en vez de 0.',
          'Restar fechas en SQLite directamente con fecha_b - fecha_a (solo resta el año como texto numérico: \'2025-05-01\' - \'2025-04-20\' daría 0).',
        ],
        tip: 'Al terminar cualquier ejercicio de entrevista, revisa mentalmente 4 cosas: ¿el grano es correcto?, ¿hay filas duplicadas por un JOIN?, ¿qué pasa con los NULL?, ¿necesito desempate en ORDER BY?',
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
