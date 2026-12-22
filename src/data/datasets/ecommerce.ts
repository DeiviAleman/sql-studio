import type {
  DatasetContent,
  DatasetMeta,
  Exercise,
  TableMeta,
  TheoryExample,
} from '../../types/curriculum';
import {
  PERSON_FIRST_NAMES,
  PERSON_LAST_NAMES,
  SPANISH_COUNTRIES,
  buildCodeMirrorSchema,
  createRng,
  formatIsoDate,
  pick,
  round2,
  sqlStr,
  stripAccents,
} from './seedUtils';

const ECOMMERCE_SCHEMA: TableMeta[] = [
  {
    name: 'categorias',
    description: 'Categorías principales y subcategorías del catálogo.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'descripcion', type: 'TEXT', nullable: true },
    ],
  },
  {
    name: 'productos',
    description: 'Catálogo de productos con precio, stock y estado.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'categoria_id', type: 'INTEGER', fk: 'categorias.id' },
      { name: 'precio', type: 'REAL' },
      { name: 'stock', type: 'INTEGER' },
      { name: 'activo', type: 'INTEGER' },
    ],
  },
  {
    name: 'clientes',
    description: 'Clientes registrados en distintos países de habla hispana.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'email', type: 'TEXT' },
      { name: 'telefono', type: 'TEXT', nullable: true },
      { name: 'ciudad', type: 'TEXT' },
      { name: 'pais', type: 'TEXT' },
      { name: 'fecha_registro', type: 'TEXT' },
    ],
  },
  {
    name: 'empleados',
    description: 'Equipo interno de la empresa con jerarquía de jefaturas.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'cargo', type: 'TEXT' },
      { name: 'departamento', type: 'TEXT' },
      { name: 'salario', type: 'REAL' },
      { name: 'fecha_ingreso', type: 'TEXT' },
      { name: 'jefe_id', type: 'INTEGER', fk: 'empleados.id', nullable: true },
    ],
  },
  {
    name: 'pedidos',
    description: 'Cabecera de los pedidos realizados por los clientes.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'cliente_id', type: 'INTEGER', fk: 'clientes.id' },
      { name: 'fecha', type: 'TEXT' },
      { name: 'estado', type: 'TEXT' },
      { name: 'total', type: 'REAL' },
    ],
  },
  {
    name: 'detalle_pedidos',
    description: 'Líneas de producto incluidas en cada pedido.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'pedido_id', type: 'INTEGER', fk: 'pedidos.id' },
      { name: 'producto_id', type: 'INTEGER', fk: 'productos.id' },
      { name: 'cantidad', type: 'INTEGER' },
      { name: 'precio_unitario', type: 'REAL' },
    ],
  },
  {
    name: 'resenas',
    description: 'Valoraciones y comentarios dejados por los clientes.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'producto_id', type: 'INTEGER', fk: 'productos.id' },
      { name: 'cliente_id', type: 'INTEGER', fk: 'clientes.id' },
      { name: 'calificacion', type: 'INTEGER' },
      { name: 'comentario', type: 'TEXT', nullable: true },
      { name: 'fecha', type: 'TEXT' },
    ],
  },
];

const BASE_CATEGORIES = [
  'Electrónica', 'Accesorios', 'Hogar Inteligente', 'Audio', 'Oficina',
  'Redes y Wi-Fi', 'Almacenamiento', 'Iluminación', 'Gaming', 'Fotografía',
  'Cables y Energía', 'Ergonomía', 'Wearables', 'Impresión', 'Seguridad',
  'Climatización', 'TV y Video', 'Movilidad', 'Tablets y Lectores', 'Componentes',
];

const CATEGORY_MODIFIERS = ['General', 'Pro', 'Esencial', 'Compact', 'Eco'];

const PRODUCT_BASES = [
  'Portátil', 'Monitor', 'Tablet', 'Teclado', 'Ratón',
  'Hub USB-C', 'Bombilla Wi-Fi', 'Termostato', 'Enchufe', 'Auriculares',
  'Micrófono', 'Altavoz', 'Silla', 'Lámpara LED', 'Soporte',
  'Webcam', 'Router Mesh', 'SSD NVMe', 'Cargador GaN', 'Mochila Tech',
];

const PRODUCT_TAGS = [
  'Pro 14"', '4K Ultra', 'Air 11"', 'RGB', 'Ergo',
  'Lite', 'Studio', 'Plus', 'Max', 'Mini',
];

const DEPARTMENTS = ['Dirección', 'Tecnología', 'Ventas', 'Soporte', 'Producto'] as const;

const DEPT_ROLES: Record<(typeof DEPARTMENTS)[number], string[]> = {
  Dirección: ['Directora General', 'VP Operaciones', 'Director Financiero', 'Asesor Estratégico'],
  Tecnología: ['Director de Tecnología', 'Ingeniero Backend Senior', 'Ingeniera Frontend', 'Ingeniero DevOps', 'Data Engineer'],
  Ventas: ['Directora de Ventas', 'Ejecutivo de Cuentas', 'Especialista Comercial', 'Account Manager'],
  Soporte: ['Líder de Soporte', 'Especialista Nivel 2', 'Agente Técnico', 'Analista de Calidad'],
  Producto: ['Head of Product', 'Product Manager', 'Diseñador UX', 'Research Lead'],
};

const REVIEW_COMMENTS = [
  'Excelente rendimiento para desarrollo y multitarea.',
  'Muy buena calidad de construcción y envío rápido.',
  'Relación calidad-precio sobresaliente.',
  'Fácil de configurar desde la primera vez.',
  'Cumple con lo esperado, totalmente recomendable.',
  'Muy cómodo para uso diario en la oficina.',
  'Llegó perfectamente embalado y funcionando.',
  'El puerto dejó de funcionar a la semana.',
  'No se conectó bien con mi red Wi-Fi.',
  'Sonido nítido y batería de larga duración.',
];

function buildEcommerceSeedSql(): string {
  const rng = createRng(202501);
  const lines: string[] = [
    'PRAGMA foreign_keys = ON;',
    `CREATE TABLE categorias (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT
);`,
    `CREATE TABLE productos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria_id INTEGER NOT NULL,
  precio REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  activo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);`,
    `CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefono TEXT,
  ciudad TEXT NOT NULL,
  pais TEXT NOT NULL,
  fecha_registro TEXT NOT NULL
);`,
    `CREATE TABLE empleados (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  cargo TEXT NOT NULL,
  departamento TEXT NOT NULL,
  salario REAL NOT NULL,
  fecha_ingreso TEXT NOT NULL,
  jefe_id INTEGER,
  FOREIGN KEY (jefe_id) REFERENCES empleados(id)
);`,
    `CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  fecha TEXT NOT NULL,
  estado TEXT NOT NULL,
  total REAL NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);`,
    `CREATE TABLE detalle_pedidos (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario REAL NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);`,
    `CREATE TABLE resenas (
  id INTEGER PRIMARY KEY,
  producto_id INTEGER NOT NULL,
  cliente_id INTEGER NOT NULL,
  calificacion INTEGER NOT NULL,
  comentario TEXT,
  fecha TEXT NOT NULL,
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);`,
  ];

  // 1. Categorias (100 rows)
  const catValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const name =
      i <= 20
        ? BASE_CATEGORIES[i - 1]
        : `${BASE_CATEGORIES[(i - 1) % 20]} ${CATEGORY_MODIFIERS[Math.floor((i - 1) / 20)]}`;
    const desc =
      i % 15 === 0
        ? 'NULL'
        : sqlStr(`Línea especializada de ${name.toLowerCase()} para clientes y empresas.`);
    catValues.push(`(${i}, ${sqlStr(name)}, ${desc})`);
  }
  lines.push(`INSERT INTO categorias (id, nombre, descripcion) VALUES\n${catValues.join(',\n')};`);

  // 2. Productos (100 rows) — 5 per category (ids 1..20), strictly unique prices per category
  const productPrices = new Map<number, number>();
  const prodValues: string[] = [];
  const priceTiers = [24.99, 69.5, 139.0, 329.0, 899.0];
  for (let i = 1; i <= 100; i++) {
    const catId = ((i - 1) % 20) + 1;
    const slotInCat = Math.floor((i - 1) / 20); // 0..4
    const baseName = PRODUCT_BASES[(i - 1) % PRODUCT_BASES.length];
    const tag = PRODUCT_TAGS[(slotInCat + catId) % PRODUCT_TAGS.length];
    const name =
      i === 1
        ? 'Portátil Pro 14"'
        : i === 2
        ? 'Monitor 27" 4K'
        : i === 4
        ? 'Teclado Mecánico RGB'
        : i === 9
        ? 'Enchufe Medidor Energía'
        : i === 13
        ? 'Silla Ergonómica Mesh'
        : `${baseName} ${tag} #${i}`;
    // Strictly unique price inside each category
    const jitter = round2((catId * 3.25) + (rng() * 12));
    const price = round2(priceTiers[slotInCat] + jitter);
    productPrices.set(i, price);
    // Include several out-of-stock active items (for ex-27) and inactive items
    const isOutOfStock = i % 14 === 0 || i === 99;
    const stock = isOutOfStock ? 0 : Math.floor(rng() * 65) + 4;
    const activo = i === 96 || i === 98 || i === 100 ? 0 : 1;
    prodValues.push(`(${i}, ${sqlStr(name)}, ${catId}, ${price}, ${stock}, ${activo})`);
  }
  lines.push(`INSERT INTO productos (id, nombre, categoria_id, precio, stock, activo) VALUES\n${prodValues.join(',\n')};`);

  // 3. Clientes (100 rows) — ids 91..100 have zero orders; ~12 have telefono NULL
  const clientValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const first = PERSON_FIRST_NAMES[(i - 1) % PERSON_FIRST_NAMES.length];
    const last = PERSON_LAST_NAMES[Math.floor((i - 1) / 2 + (i % 7) * 5) % PERSON_LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    const cInfo = SPANISH_COUNTRIES[(i - 1) % SPANISH_COUNTRIES.length];
    const email = `${stripAccents(first)}.${stripAccents(last)}${i}@correo.${cInfo.ext}`;
    const telefono =
      i % 9 === 0 || i === 3 || i === 7
        ? 'NULL'
        : sqlStr(`${cInfo.dial} 6${String(10 + (i % 89)).padStart(2, '0')} ${String(100 + (i * 7) % 899)} ${String(100 + (i * 13) % 899)}`);
    const regYear = i <= 62 ? 2024 : 2025;
    const regMonth = ((i * 3) % (regYear === 2024 ? 12 : 4)) + 1;
    const regDay = ((i * 5) % 27) + 1;
    clientValues.push(
      `(${i}, ${sqlStr(fullName)}, ${sqlStr(email)}, ${telefono}, ${sqlStr(cInfo.city)}, ${sqlStr(cInfo.country)}, ${sqlStr(formatIsoDate(regYear, regMonth, regDay))})`
    );
  }
  lines.push(`INSERT INTO clientes (id, nombre, email, telefono, ciudad, pais, fecha_registro) VALUES\n${clientValues.join(',\n')};`);

  // 4. Empleados (100 rows) — CEO id=1 jefe_id=NULL; strictly unique salaries per dept
  const empValues: string[] = [];
  const deptRankCounters: Record<string, number> = {};
  for (let i = 1; i <= 100; i++) {
    const dept = i === 1 ? 'Dirección' : DEPARTMENTS[(i - 1) % DEPARTMENTS.length];
    const countInDept = deptRankCounters[dept] ?? 0;
    deptRankCounters[dept] = countInDept + 1;
    const roles = DEPT_ROLES[dept];
    const role = roles[countInDept % roles.length];
    const first = PERSON_FIRST_NAMES[(i + 11) % PERSON_FIRST_NAMES.length];
    const last = PERSON_LAST_NAMES[(i * 3 + 5) % PERSON_LAST_NAMES.length];
    const fullName = i === 1 ? 'Laura Gómez' : `${first} ${last}`;
    const baseSalary = dept === 'Dirección' ? 98000 : dept === 'Tecnología' ? 84000 : dept === 'Producto' ? 76000 : dept === 'Ventas' ? 72000 : 62000;
    // Strictly descending unique salary inside every department
    const salary = round2(baseSalary - countInDept * 1350);
    const year = 2020 + (i % 5);
    const month = ((i * 2) % 12) + 1;
    const day = ((i * 7) % 27) + 1;
    const jefeId = i === 1 ? 'NULL' : i <= 5 ? 1 : ((i - 2) % 5) + 1;
    empValues.push(
      `(${i}, ${sqlStr(fullName)}, ${sqlStr(role)}, ${sqlStr(dept)}, ${salary}, ${sqlStr(formatIsoDate(year, month, day))}, ${jefeId})`
    );
  }
  lines.push(`INSERT INTO empleados (id, nombre, cargo, departamento, salario, fecha_ingreso, jefe_id) VALUES\n${empValues.join(',\n')};`);

  // 5. Detalle_pedidos (100 rows) + exact Pedidos totals (100 rows)
  // Orders 1..20 have 2 items each (40 rows); Orders 21..80 have 1 item each (60 rows) = 100 rows.
  // Orders 81..100 are 'cancelado' with 0 detalle rows.
  // Products 95..100 never appear in detalle_pedidos (for ex-18).
  const detalleValues: string[] = [];
  const orderTotals = new Map<number, number>();
  let detId = 1;

  for (let orderId = 1; orderId <= 80; orderId++) {
    let prodA: number;
    let prodB: number | null = null;
    if (orderId <= 6) {
      // Force frequent pair (9, 13) across 6 orders
      prodA = 9;
      prodB = 13;
    } else if (orderId <= 10) {
      // Force frequent pair (4, 11) across 4 orders
      prodA = 4;
      prodB = 11;
    } else if (orderId <= 20) {
      prodA = ((orderId * 4) % 90) + 1;
      prodB = ((orderId * 4 + 7) % 90) + 1;
      if (prodB === prodA) prodB = prodA + 1;
    } else {
      prodA = ((orderId * 3) % 94) + 1;
    }

    const qtyA = (orderId % 3) + 1;
    const priceA = productPrices.get(prodA)!;
    detalleValues.push(`(${detId++}, ${orderId}, ${prodA}, ${qtyA}, ${priceA})`);
    let sum = qtyA * priceA;

    if (prodB !== null) {
      const qtyB = (orderId % 2) + 1;
      const priceB = productPrices.get(prodB)!;
      detalleValues.push(`(${detId++}, ${orderId}, ${prodB}, ${qtyB}, ${priceB})`);
      sum += qtyB * priceB;
    }
    orderTotals.set(orderId, round2(sum));
  }

  const orderValues: string[] = [];
  for (let orderId = 1; orderId <= 100; orderId++) {
    // Only clients 1..90 have orders (91..100 have 0 orders for ex-14).
    // Bias repeat customers in 1..30 so LAG/HAVING exercises have rich data.
    const clientId =
      orderId <= 60 ? ((orderId - 1) % 30) + 1 : 31 + ((orderId - 61) % 60);
    const month = ((orderId - 1) % 6) + 1; // Jan..Jun 2025
    const day = ((orderId * 5) % 27) + 1;
    let estado: string;
    if (orderId > 80) {
      estado = 'cancelado';
    } else if (orderId % 10 === 0) {
      estado = 'pendiente';
    } else if (orderId % 6 === 0) {
      estado = 'enviado';
    } else {
      estado = 'entregado';
    }
    const total = orderTotals.get(orderId) ?? round2(120 + (orderId % 10) * 45.5);
    orderValues.push(
      `(${orderId}, ${clientId}, ${sqlStr(formatIsoDate(2025, month, day))}, ${sqlStr(estado)}, ${total})`
    );
  }

  lines.push(`INSERT INTO pedidos (id, cliente_id, fecha, estado, total) VALUES\n${orderValues.join(',\n')};`);
  lines.push(`INSERT INTO detalle_pedidos (id, pedido_id, producto_id, cantidad, precio_unitario) VALUES\n${detalleValues.join(',\n')};`);

  // 6. Resenas (100 rows) — ~10 with calificacion = 1; ~15 with comentario NULL
  const resenaValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const prodId = ((i * 3) % 90) + 1;
    const clientId = ((i * 7) % 90) + 1;
    const calificacion = i % 10 === 0 ? 1 : (i % 5 === 0 ? 2 : i % 4 === 0 ? 3 : i % 2 === 0 ? 4 : 5);
    const comentario =
      i % 7 === 0
        ? 'NULL'
        : calificacion === 1
        ? sqlStr(REVIEW_COMMENTS[7 + (i % 2)])
        : sqlStr(pick(REVIEW_COMMENTS, i));
    const month = ((i - 1) % 6) + 1;
    const day = ((i * 3) % 27) + 1;
    resenaValues.push(
      `(${i}, ${prodId}, ${clientId}, ${calificacion}, ${comentario}, ${sqlStr(formatIsoDate(2025, month, day))})`
    );
  }
  lines.push(`INSERT INTO resenas (id, producto_id, cliente_id, calificacion, comentario, fecha) VALUES\n${resenaValues.join(',\n')};`);

  return lines.join('\n\n');
}

export const ECOMMERCE_META: DatasetMeta = {
  id: 'ecommerce',
  name: 'E-commerce y Empresa',
  shortName: 'E-commerce',
  description:
    'Tienda online con catálogo, pedidos, clientes de Hispanoamérica, reseñas y jerarquía interna de empleados (7 tablas × 100 filas).',
  badge: '700 filas',
  defaultTable: 'productos',
  schemaMeta: ECOMMERCE_SCHEMA,
  codeMirrorSchema: buildCodeMirrorSchema(ECOMMERCE_SCHEMA),
  allowedTableNames: new Set(ECOMMERCE_SCHEMA.map((t) => t.name)),
  relationships: [
    { from: 'productos', to: 'categorias', label: 'categoria_id → id' },
    { from: 'pedidos', to: 'clientes', label: 'cliente_id → id' },
    { from: 'detalle_pedidos', to: 'pedidos', label: 'pedido_id → id' },
    { from: 'detalle_pedidos', to: 'productos', label: 'producto_id → id' },
    { from: 'resenas', to: 'productos', label: 'producto_id → id' },
    { from: 'empleados', to: 'empleados', label: 'jefe_id → id (Self)' },
  ],
  buildSeedSql: buildEcommerceSeedSql,
};

const ECOMMERCE_THEORY_EXAMPLES: Record<string, TheoryExample[][]> = {
  'mod-1-select': [
    [
      {
        label: 'Ver nombres y correos de clientes',
        description: 'Consulta básica proyectando dos columnas (primeros 10).',
        sql: 'SELECT nombre, email\nFROM clientes\nLIMIT 10;',
      },
      {
        label: 'Usar alias en productos',
        description: 'Renombra columnas con AS para mejorar la lectura.',
        sql: 'SELECT nombre AS producto, precio AS precio_eur\nFROM productos\nLIMIT 5;',
      },
    ],
    [
      {
        label: 'Estados distintos de pedidos',
        description: 'Elimina duplicados y ordena alfabéticamente.',
        sql: 'SELECT DISTINCT estado\nFROM pedidos\nORDER BY estado ASC;',
      },
      {
        label: 'Top 5 empleados mejor pagados',
        description: 'Ordena de mayor a menor salario y toma 5 filas.',
        sql: 'SELECT nombre, cargo, salario\nFROM empleados\nORDER BY salario DESC\nLIMIT 5;',
      },
    ],
  ],
  'mod-2-where': [
    [
      {
        label: 'Pedidos entregados mayores a 500',
        description: 'Combina igualdad y comparación con AND.',
        sql: "SELECT id, fecha, estado, total\nFROM pedidos\nWHERE estado = 'entregado' AND total > 500\nORDER BY total DESC\nLIMIT 10;",
      },
      {
        label: 'Clientes de España o México',
        description: 'Usa IN para filtrar varios valores.',
        sql: "SELECT nombre, ciudad, pais\nFROM clientes\nWHERE pais IN ('España', 'México')\nORDER BY pais, ciudad\nLIMIT 10;",
      },
    ],
    [
      {
        label: 'Productos que contienen "Pro" o "4K"',
        description: 'Búsqueda de subcadenas con LIKE y comodines %.',
        sql: "SELECT nombre, precio\nFROM productos\nWHERE nombre LIKE '%Pro%' OR nombre LIKE '%4K%'\nLIMIT 10;",
      },
      {
        label: 'Reseñas sin comentario escrito',
        description: 'Detecta campos nulos correctamente con IS NULL.',
        sql: 'SELECT id, producto_id, calificacion, comentario\nFROM resenas\nWHERE comentario IS NULL\nLIMIT 10;',
      },
    ],
  ],
  'mod-3-group-by': [
    [
      {
        label: 'Resumen salarial de la empresa',
        description: 'Agrega toda la tabla empleados sin GROUP BY.',
        sql: 'SELECT\n  COUNT(*) AS num_empleados,\n  ROUND(AVG(salario), 2) AS salario_promedio,\n  MAX(salario) AS salario_maximo\nFROM empleados;',
      },
      {
        label: 'Empleados por departamento',
        description: 'Agrupa salarios y conteos por departamento.',
        sql: 'SELECT\n  departamento,\n  COUNT(*) AS personas,\n  ROUND(AVG(salario), 2) AS salario_medio\nFROM empleados\nGROUP BY departamento\nORDER BY salario_medio DESC;',
      },
    ],
    [
      {
        label: 'Productos con valoración media >= 4.5',
        description: 'Filtra grupos ya agregados usando HAVING.',
        sql: 'SELECT producto_id, COUNT(*) AS resenas, ROUND(AVG(calificacion), 2) AS promedio\nFROM resenas\nGROUP BY producto_id\nHAVING AVG(calificacion) >= 4.5\nORDER BY promedio DESC, resenas DESC\nLIMIT 10;',
      },
    ],
  ],
  'mod-4-joins': [
    [
      {
        label: 'Reseñas con nombre de producto y cliente',
        description: 'Combina tres tablas con INNER JOIN.',
        sql: 'SELECT\n  p.nombre AS producto,\n  c.nombre AS cliente,\n  r.calificacion\nFROM resenas r\nINNER JOIN productos p ON r.producto_id = p.id\nINNER JOIN clientes c ON r.cliente_id = c.id\nORDER BY r.calificacion DESC, p.nombre ASC\nLIMIT 10;',
      },
    ],
    [
      {
        label: 'Productos sin reseñas',
        description: 'Patrón LEFT JOIN + IS NULL para detectar ausencias.',
        sql: 'SELECT p.nombre\nFROM productos p\nLEFT JOIN resenas r ON p.id = r.producto_id\nWHERE r.id IS NULL\nORDER BY p.nombre ASC\nLIMIT 10;',
      },
    ],
  ],
  'mod-5-subqueries-case': [
    [
      {
        label: 'Empleados que ganan más que el promedio',
        description: 'Compara cada fila contra un valor calculado dinámicamente.',
        sql: 'SELECT nombre, departamento, salario\nFROM empleados\nWHERE salario > (SELECT AVG(salario) FROM empleados)\nORDER BY salario DESC\nLIMIT 10;',
      },
      {
        label: 'Categorías con algún producto mayor a 800',
        description: 'Usa IN con una subconsulta.',
        sql: 'SELECT nombre\nFROM categorias\nWHERE id IN (\n  SELECT categoria_id FROM productos WHERE precio > 800\n)\nORDER BY nombre ASC;',
      },
    ],
    [
      {
        label: 'Clasificar pedidos por tamaño',
        description: 'Crea etiquetas condicionales con CASE WHEN.',
        sql: "SELECT id, total,\n  CASE\n    WHEN total >= 600 THEN 'Grande'\n    WHEN total >= 250 THEN 'Mediano'\n    ELSE 'Pequeño'\n  END AS tamano\nFROM pedidos\nLIMIT 10;",
      },
    ],
  ],
  'mod-6-ctes-window': [
    [
      {
        label: 'Departamentos con salario medio > 60 000',
        description: 'Paso 1 en CTE, paso 2 filtro sobre el resumen.',
        sql: 'WITH salarios_depto AS (\n  SELECT departamento, ROUND(AVG(salario), 2) AS promedio\n  FROM empleados\n  GROUP BY departamento\n)\nSELECT departamento, promedio\nFROM salarios_depto\nWHERE promedio > 60000\nORDER BY promedio DESC;',
      },
    ],
    [
      {
        label: 'Diferencia salarial frente al máximo',
        description: 'Usa MAX() OVER() sin colapsar las filas de empleados.',
        sql: 'SELECT\n  nombre,\n  salario,\n  MAX(salario) OVER () - salario AS brecha_al_maximo\nFROM empleados\nORDER BY salario DESC\nLIMIT 10;',
      },
    ],
  ],
  'mod-7-dml': [
    [
      {
        label: 'Insertar y consultar nueva categoría',
        description: 'Inserta una fila (id 101) y verifica inmediatamente.',
        sql: "INSERT INTO categorias (id, nombre, descripcion)\nVALUES (101, 'Robótica Educativa', 'Kits y sensores para aprendizaje');\n\nSELECT * FROM categorias WHERE id >= 99 ORDER BY id;",
      },
    ],
    [
      {
        label: 'Simular subida de salario en Soporte',
        description: 'Actualiza el departamento y muestra el resultado.',
        sql: "UPDATE empleados\nSET salario = ROUND(salario * 1.10, 2)\nWHERE departamento = 'Soporte';\n\nSELECT nombre, departamento, salario FROM empleados WHERE departamento = 'Soporte' ORDER BY id LIMIT 10;",
      },
    ],
  ],
  'mod-8-entrevistas': [
    [
      {
        label: 'Top 2 productos más caros por categoría',
        description: 'Patrón Top-N por grupo con CTE y DENSE_RANK().',
        sql: 'WITH ranking_cat AS (\n  SELECT\n    c.nombre AS categoria,\n    p.nombre AS producto,\n    p.precio,\n    DENSE_RANK() OVER (\n      PARTITION BY p.categoria_id\n      ORDER BY p.precio DESC\n    ) AS rk\n  FROM productos p\n  INNER JOIN categorias c ON p.categoria_id = c.id\n)\nSELECT categoria, producto, precio, rk\nFROM ranking_cat\nWHERE rk <= 2\nORDER BY categoria ASC, rk ASC, producto ASC\nLIMIT 12;',
      },
      {
        label: 'Comparar cada pedido con el anterior del cliente',
        description: 'Usa LAG() particionado por cliente y ordenado por fecha.',
        sql: "SELECT\n  c.nombre AS cliente,\n  p.fecha,\n  p.total,\n  LAG(p.total) OVER (\n    PARTITION BY p.cliente_id\n    ORDER BY p.fecha ASC, p.id ASC\n  ) AS total_anterior\nFROM pedidos p\nINNER JOIN clientes c ON p.cliente_id = c.id\nWHERE p.estado != 'cancelado'\nORDER BY c.nombre ASC, p.fecha ASC\nLIMIT 12;",
      },
    ],
    [
      {
        label: 'Resumen pivote de productos activos vs inactivos',
        description: 'Transforma estados en columnas usando SUM(CASE WHEN ...).',
        sql: 'SELECT\n  c.nombre AS categoria,\n  SUM(CASE WHEN p.activo = 1 THEN 1 ELSE 0 END) AS activos,\n  SUM(CASE WHEN p.activo = 0 THEN 1 ELSE 0 END) AS inactivos\nFROM categorias c\nLEFT JOIN productos p ON c.id = p.categoria_id\nGROUP BY c.id, c.nombre\nHAVING COUNT(p.id) > 0\nORDER BY c.nombre ASC\nLIMIT 12;',
      },
      {
        label: 'Días hasta el primer pedido de cada cliente',
        description: 'Calcula diferencias de fechas en SQLite usando julianday().',
        sql: "SELECT\n  c.nombre AS cliente,\n  c.fecha_registro,\n  MIN(p.fecha) AS primer_pedido,\n  CAST(julianday(MIN(p.fecha)) - julianday(c.fecha_registro) AS INTEGER) AS dias_hasta_compra\nFROM clientes c\nINNER JOIN pedidos p ON c.id = p.cliente_id\nWHERE p.estado != 'cancelado'\nGROUP BY c.id, c.nombre, c.fecha_registro\nORDER BY dias_hasta_compra ASC\nLIMIT 10;",
      },
    ],
  ],
};

const ECOMMERCE_EXERCISES: Exercise[] = [
  // Módulo 1
  {
    id: 'ex-01',
    datasetId: 'ecommerce',
    moduleId: 'mod-1-select',
    order: 1,
    title: 'Columnas y alias de clientes',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Muestra todos los clientes con su nombre, ciudad y país, usando los alias exactos: cliente, ciudad y pais. Ordena el resultado por cliente de forma ascendente.',
    expectedNote: 'Columnas exactas: cliente, ciudad, pais · Orden: cliente ASC',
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
      'Añade ORDER BY cliente ASC al final.',
    ],
  },
  {
    id: 'ex-02',
    datasetId: 'ecommerce',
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
      'Ordena alfabéticamente con ORDER BY pais ASC.',
    ],
  },
  {
    id: 'ex-03',
    datasetId: 'ecommerce',
    moduleId: 'mod-1-select',
    order: 3,
    title: 'Top 5 productos más caros',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Lista los 5 productos más caros del catálogo mostrando nombre y precio, ordenados de mayor a menor precio y luego por nombre ASC para desempatar.',
    expectedNote: 'Columnas: nombre, precio · Orden: precio DESC, nombre ASC · Máximo 5 filas',
    relevantTables: ['productos'],
    starterSql: '-- Muestra los 5 productos con mayor precio\n',
    solutionSql: `SELECT nombre, precio
FROM productos
ORDER BY precio DESC, nombre ASC
LIMIT 5;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: [
      'Usa ORDER BY precio DESC, nombre ASC.',
      'Añade LIMIT 5 para devolver solo los primeros cinco.',
    ],
  },
  {
    id: 'ex-04',
    datasetId: 'ecommerce',
    moduleId: 'mod-1-select',
    order: 4,
    title: 'Valor total del inventario por producto',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Calcula el valor en inventario de cada producto multiplicando precio por stock. Muestra: nombre, precio, stock y valor_inventario (redondeado a 2 decimales con ROUND). Ordena por valor_inventario DESC y luego por nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, precio, stock, valor_inventario · Orden: valor_inventario DESC, nombre ASC',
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
      'Envuelve la multiplicación en ROUND(precio * stock, 2) AS valor_inventario.',
      'Usa ORDER BY valor_inventario DESC, nombre ASC.',
    ],
  },
  // Módulo 2
  {
    id: 'ex-05',
    datasetId: 'ecommerce',
    moduleId: 'mod-2-where',
    order: 5,
    title: 'Productos activos en rango de precio',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Encuentra los productos activos (activo = 1) cuyo precio esté entre 50 y 250 inclusive. Muestra nombre, precio y stock, ordenados por precio ASC y nombre ASC.',
    expectedNote: 'Columnas: nombre, precio, stock · Filtro: activo = 1 y BETWEEN 50 AND 250 · Orden: precio ASC, nombre ASC',
    relevantTables: ['productos'],
    starterSql: '-- Filtra productos activos con precio entre 50 y 250\n',
    solutionSql: `SELECT nombre, precio, stock
FROM productos
WHERE activo = 1
  AND precio BETWEEN 50 AND 250
ORDER BY precio ASC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: [
      'Usa activo = 1 AND precio BETWEEN 50 AND 250.',
      'Ordena con ORDER BY precio ASC, nombre ASC.',
    ],
  },
  {
    id: 'ex-06',
    datasetId: 'ecommerce',
    moduleId: 'mod-2-where',
    order: 6,
    title: 'Pedidos en curso o cancelados',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Obtén los pedidos cuyo estado sea "pendiente" o "cancelado" usando el operador IN. Muestra id, fecha, estado y total, ordenados por fecha DESC e id ASC.',
    expectedNote: 'Columnas: id, fecha, estado, total · Orden: fecha DESC, id ASC',
    relevantTables: ['pedidos'],
    starterSql: '-- Usa WHERE estado IN (...)\n',
    solutionSql: `SELECT id, fecha, estado, total
FROM pedidos
WHERE estado IN ('pendiente', 'cancelado')
ORDER BY fecha DESC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIN\\b', label: 'el operador IN' }],
    hints: [
      "Usa WHERE estado IN ('pendiente', 'cancelado').",
      'Ordena con ORDER BY fecha DESC, id ASC.',
    ],
  },
  {
    id: 'ex-07',
    datasetId: 'ecommerce',
    moduleId: 'mod-2-where',
    order: 7,
    title: 'Búsqueda de correos o nombres',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Lista los clientes cuyo email termine en ".es" o cuyo nombre empiece por "M". Muestra nombre, email y pais, ordenados por nombre ASC e id ASC.',
    expectedNote: 'Columnas: nombre, email, pais · Filtro: LIKE + OR · Orden: nombre ASC, id ASC',
    relevantTables: ['clientes'],
    starterSql: '-- Usa LIKE con el comodín %\n',
    solutionSql: `SELECT nombre, email, pais
FROM clientes
WHERE email LIKE '%.es' OR nombre LIKE 'M%'
ORDER BY nombre ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLIKE\\b', label: 'el operador LIKE' }],
    hints: [
      "email LIKE '%.es' coincide con correos terminados en .es.",
      "nombre LIKE 'M%' coincide con nombres que empiezan por M.",
    ],
  },
  {
    id: 'ex-08',
    datasetId: 'ecommerce',
    moduleId: 'mod-2-where',
    order: 8,
    title: 'Clientes sin teléfono registrado',
    difficulty: 'basico',
    kind: 'select',
    prompt:
      'Identifica a los clientes que no tienen teléfono registrado (valor NULL). Muestra nombre, email y ciudad, ordenados por nombre ASC.',
    expectedNote: 'Columnas: nombre, email, ciudad · Filtro: telefono IS NULL · Orden: nombre ASC',
    relevantTables: ['clientes'],
    starterSql: '-- Recuerda: los nulos se comparan con IS NULL\n',
    solutionSql: `SELECT nombre, email, ciudad
FROM clientes
WHERE telefono IS NULL
ORDER BY nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIS\\s+NULL\\b', label: 'IS NULL' }],
    hints: [
      'No uses telefono = NULL; usa WHERE telefono IS NULL.',
    ],
  },
  // Módulo 3
  {
    id: 'ex-09',
    datasetId: 'ecommerce',
    moduleId: 'mod-3-group-by',
    order: 9,
    title: 'Métricas globales de pedidos entregados',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Para los pedidos con estado "entregado", calcula: total_pedidos (cantidad), ingresos_totales (suma de total redondeada a 2 decimales) y ticket_promedio (promedio de total redondeado a 2 decimales).',
    expectedNote: 'Una fila con columnas exactas: total_pedidos, ingresos_totales, ticket_promedio',
    relevantTables: ['pedidos'],
    starterSql: "-- Agrega solo los pedidos con estado = 'entregado'\n",
    solutionSql: `SELECT
  COUNT(*) AS total_pedidos,
  ROUND(SUM(total), 2) AS ingresos_totales,
  ROUND(AVG(total), 2) AS ticket_promedio
FROM pedidos
WHERE estado = 'entregado';`,
    orderMatters: false,
    checkColumnNames: true,
    hints: [
      "Filtra primero con WHERE estado = 'entregado'.",
      'Usa COUNT(*), ROUND(SUM(total), 2) y ROUND(AVG(total), 2).',
    ],
  },
  {
    id: 'ex-10',
    datasetId: 'ecommerce',
    moduleId: 'mod-3-group-by',
    order: 10,
    title: 'Catálogo por categoría',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Agrupa la tabla productos por categoria_id y muestra: categoria_id, num_productos (cantidad de productos) y precio_promedio (redondeado a 2 decimales). Ordena por categoria_id ASC.',
    expectedNote: 'Columnas exactas: categoria_id, num_productos, precio_promedio · Orden: categoria_id ASC',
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
    requiredPatterns: [{ pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' }],
    hints: [
      'Incluye GROUP BY categoria_id.',
      'Calcula COUNT(*) AS num_productos y ROUND(AVG(precio), 2) AS precio_promedio.',
    ],
  },
  {
    id: 'ex-11',
    datasetId: 'ecommerce',
    moduleId: 'mod-3-group-by',
    order: 11,
    title: 'Clientes recurrentes (HAVING)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Encuentra los cliente_id que han realizado más de 1 pedido en total (sin importar el estado). Muestra: cliente_id, total_pedidos y gasto_total (suma de total redondeada a 2 decimales). Ordena por total_pedidos DESC, gasto_total DESC y cliente_id ASC.',
    expectedNote: 'Columnas exactas: cliente_id, total_pedidos, gasto_total · Orden: total_pedidos DESC, gasto_total DESC, cliente_id ASC',
    relevantTables: ['pedidos'],
    starterSql: '-- Agrupa por cliente_id y filtra con HAVING\n',
    solutionSql: `SELECT
  cliente_id,
  COUNT(*) AS total_pedidos,
  ROUND(SUM(total), 2) AS gasto_total
FROM pedidos
GROUP BY cliente_id
HAVING COUNT(*) > 1
ORDER BY total_pedidos DESC, gasto_total DESC, cliente_id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bHAVING\\b', label: 'la cláusula HAVING' }],
    hints: [
      'Agrupa con GROUP BY cliente_id.',
      'Usa HAVING COUNT(*) > 1.',
    ],
  },
  {
    id: 'ex-12',
    datasetId: 'ecommerce',
    moduleId: 'mod-3-group-by',
    order: 12,
    title: 'Ingresos por estado de pedido',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Muestra cada estado de pedido junto con la cantidad de pedidos (cantidad) y el importe acumulado (monto_total, redondeado a 2 decimales). Ordena por monto_total DESC.',
    expectedNote: 'Columnas exactas: estado, cantidad, monto_total · Orden: monto_total DESC',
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
    hints: ['Usa GROUP BY estado y ROUND(SUM(total), 2) AS monto_total.'],
  },
  // Módulo 4
  {
    id: 'ex-13',
    datasetId: 'ecommerce',
    moduleId: 'mod-4-joins',
    order: 13,
    title: 'Productos con el nombre de su categoría',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Muestra todos los productos junto con el nombre de su categoría. Devuelve las columnas exactas: producto, categoria y precio. Ordena por categoria ASC, precio DESC y producto ASC.',
    expectedNote: 'Columnas exactas: producto, categoria, precio · Orden: categoria ASC, precio DESC, producto ASC',
    relevantTables: ['productos', 'categorias'],
    starterSql: '-- Une productos con categorias usando INNER JOIN\n',
    solutionSql: `SELECT
  p.nombre AS producto,
  c.nombre AS categoria,
  p.precio
FROM productos p
INNER JOIN categorias c ON p.categoria_id = c.id
ORDER BY categoria ASC, p.precio DESC, producto ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
    hints: ['Relaciona productos.categoria_id = categorias.id.'],
  },
  {
    id: 'ex-14',
    datasetId: 'ecommerce',
    moduleId: 'mod-4-joins',
    order: 14,
    title: 'Clientes que nunca han comprado',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Usa LEFT JOIN para encontrar los clientes que todavía no tienen ningún pedido registrado. Muestra nombre, email y pais, ordenados por nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, email, pais · Orden: nombre ASC',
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
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Haz FROM clientes c LEFT JOIN pedidos p ON c.id = p.cliente_id y filtra WHERE p.id IS NULL.'],
  },
  {
    id: 'ex-15',
    datasetId: 'ecommerce',
    moduleId: 'mod-4-joins',
    order: 15,
    title: 'Detalle completo de los pedidos #1 y #8',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Une pedidos, clientes, detalle_pedidos y productos para listar las líneas de los pedidos 1 y 8. Muestra: pedido_id, cliente, producto, cantidad y subtotal (ROUND(cantidad * precio_unitario, 2)). Ordena por pedido_id ASC y producto ASC.',
    expectedNote: 'Columnas exactas: pedido_id, cliente, producto, cantidad, subtotal · Pedidos 1 y 8',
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
    hints: ['Empieza en pedidos p, une clientes, detalle_pedidos y productos, y filtra WHERE p.id IN (1, 8).'],
  },
  {
    id: 'ex-16',
    datasetId: 'ecommerce',
    moduleId: 'mod-4-joins',
    order: 16,
    title: 'Organigrama de empleados (Self-Join)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Lista a todos los empleados junto con el nombre de su jefe directo (usa LEFT JOIN sobre empleados para incluir a la Directora General con jefe = NULL). Columnas exactas: empleado, cargo y jefe. Ordena por empleado ASC y cargo ASC.',
    expectedNote: 'Columnas exactas: empleado, cargo, jefe · Incluye a la CEO · Orden: empleado ASC, cargo ASC',
    relevantTables: ['empleados'],
    starterSql: '-- Haz LEFT JOIN de empleados consigo misma usando alias e y j\n',
    solutionSql: `SELECT
  e.nombre AS empleado,
  e.cargo,
  j.nombre AS jefe
FROM empleados e
LEFT JOIN empleados j ON e.jefe_id = j.id
ORDER BY e.nombre ASC, e.cargo ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Usa FROM empleados e LEFT JOIN empleados j ON e.jefe_id = j.id.'],
  },
  // Módulo 5
  {
    id: 'ex-17',
    datasetId: 'ecommerce',
    moduleId: 'mod-5-subqueries-case',
    order: 17,
    title: 'Productos por encima del precio promedio',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Encuentra los productos cuyo precio sea estrictamente mayor que el precio promedio de todos los productos usando una subconsulta en WHERE. Muestra nombre y precio, ordenados por precio DESC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, precio · Subconsulta AVG · Orden: precio DESC, nombre ASC',
    relevantTables: ['productos'],
    starterSql: '-- Compara precio contra (SELECT AVG(precio) FROM productos)\n',
    solutionSql: `SELECT nombre, precio
FROM productos
WHERE precio > (SELECT AVG(precio) FROM productos)
ORDER BY precio DESC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\(\\s*SELECT\\b', label: 'una subconsulta SELECT entre paréntesis' }],
    hints: ['Usa WHERE precio > (SELECT AVG(precio) FROM productos).'],
  },
  {
    id: 'ex-18',
    datasetId: 'ecommerce',
    moduleId: 'mod-5-subqueries-case',
    order: 18,
    title: 'Productos que nunca se han vendido',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Usando una subconsulta con NOT IN o NOT EXISTS, encuentra los productos que no aparecen en detalle_pedidos. Muestra id, nombre y stock, ordenados por id ASC.',
    expectedNote: 'Columnas exactas: id, nombre, stock · Orden: id ASC',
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
    requiredPatterns: [{ pattern: '\\b(NOT\\s+IN|NOT\\s+EXISTS)\\b', label: 'NOT IN o NOT EXISTS' }],
    hints: ['Escribe WHERE id NOT IN (SELECT producto_id FROM detalle_pedidos).'],
  },
  {
    id: 'ex-19',
    datasetId: 'ecommerce',
    moduleId: 'mod-5-subqueries-case',
    order: 19,
    title: 'Clasificación de productos por gama',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      'Clasifica todos los productos según su precio usando CASE WHEN:\n- Menos de 60 → "Económico"\n- De 60 hasta 250 inclusive → "Medio"\n- Más de 250 → "Premium"\nMuestra nombre, precio y gama. Ordena por precio ASC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, precio, gama · Orden: precio ASC, nombre ASC',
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
    requiredPatterns: [{ pattern: '\\bCASE\\b', label: 'una expresión CASE WHEN' }],
    hints: ["Revisa los acentos exactos: 'Económico', 'Medio', 'Premium'."],
  },
  {
    id: 'ex-20',
    datasetId: 'ecommerce',
    moduleId: 'mod-5-subqueries-case',
    order: 20,
    title: 'COALESCE y año de registro de clientes',
    difficulty: 'intermedio',
    kind: 'select',
    prompt:
      "Muestra todos los clientes con: nombre, telefono (si es NULL muestra 'No registrado' usando COALESCE) y anio_registro (con strftime('%Y', fecha_registro)). Ordena por anio_registro ASC y nombre ASC.",
    expectedNote: 'Columnas exactas: nombre, telefono, anio_registro · Orden: anio_registro ASC, nombre ASC',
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
      "COALESCE(telefono, 'No registrado') AS telefono reemplaza los NULL.",
      "strftime('%Y', fecha_registro) AS anio_registro extrae el año.",
    ],
  },
  // Módulo 6
  {
    id: 'ex-21',
    datasetId: 'ecommerce',
    moduleId: 'mod-6-ctes-window',
    order: 21,
    title: 'Gasto total por cliente con CTE',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Usa una CTE (WITH) para calcular el gasto total de pedidos no cancelados (estado != "cancelado") por cliente_id. Únelo con clientes y muestra solo quienes gastaron más de 1000: nombre, num_pedidos y gasto_total (redondeado a 2 decimales). Ordena por gasto_total DESC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, num_pedidos, gasto_total · Requiere WITH · Orden: gasto_total DESC, nombre ASC',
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
WHERE g.gasto_total > 1000
ORDER BY g.gasto_total DESC, c.nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bWITH\\b', label: 'una CTE con WITH' }],
    hints: ["Filtra WHERE estado != 'cancelado' dentro de la CTE y WHERE g.gasto_total > 1000 afuera."],
  },
  {
    id: 'ex-22',
    datasetId: 'ecommerce',
    moduleId: 'mod-6-ctes-window',
    order: 22,
    title: 'Ranking salarial por departamento',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Usa ROW_NUMBER() con OVER (PARTITION BY departamento ORDER BY salario DESC) para numerar a los empleados dentro de cada departamento. Muestra: departamento, nombre, salario y puesto. Ordena por departamento ASC y puesto ASC.',
    expectedNote: 'Columnas exactas: departamento, nombre, salario, puesto · Requiere ROW_NUMBER() OVER',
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
    hints: ['PARTITION BY departamento reinicia el contador en cada área.'],
  },
  {
    id: 'ex-23',
    datasetId: 'ecommerce',
    moduleId: 'mod-6-ctes-window',
    order: 23,
    title: 'Producto más caro de cada categoría',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Combina una CTE (WITH) y ROW_NUMBER() OVER (...) para obtener únicamente el producto más caro de cada categoría que tenga productos. Muestra: categoria, producto y precio. Ordena por categoria ASC.',
    expectedNote: 'Columnas exactas: categoria, producto, precio · Requiere WITH y OVER · Orden: categoria ASC',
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
    hints: ['Filtra WHERE rn = 1 fuera de la CTE.'],
  },
  {
    id: 'ex-24',
    datasetId: 'ecommerce',
    moduleId: 'mod-6-ctes-window',
    order: 24,
    title: 'Ventas acumuladas mes a mes',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      "Para los pedidos no cancelados (estado != 'cancelado'), calcula las ventas por mes (strftime('%Y-%m', fecha)) y el acumulado histórico mes a mes usando SUM() OVER (ORDER BY mes). Muestra: mes, ventas_mes y ventas_acumuladas (ambas redondeadas a 2 decimales). Ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, ventas_mes, ventas_acumuladas · Requiere SUM() OVER · Orden: mes ASC',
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
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'una función de ventana OVER (...)' }],
    hints: ['Usa ROUND(SUM(ventas_mes) OVER (ORDER BY mes ASC), 2) AS ventas_acumuladas.'],
  },
  // Módulo 7 (DML)
  {
    id: 'ex-25',
    datasetId: 'ecommerce',
    moduleId: 'mod-7-dml',
    order: 25,
    title: 'Registrar un nuevo cliente',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt:
      "Inserta en la tabla clientes a un nuevo cliente con estos datos exactos:\n- id: 101\n- nombre: 'Valeria Soto'\n- email: 'valeria.soto101@correo.cl'\n- telefono: '+56 9 8765 4321'\n- ciudad: 'Santiago'\n- pais: 'Chile'\n- fecha_registro: '2025-06-20'",
    expectedNote: 'Sentencia INSERT INTO clientes · Verificaremos la tabla clientes resultante',
    relevantTables: ['clientes'],
    starterSql: '-- Escribe tu INSERT INTO clientes (...) VALUES (...)\n',
    solutionSql: `INSERT INTO clientes (id, nombre, email, telefono, ciudad, pais, fecha_registro)
VALUES (101, 'Valeria Soto', 'valeria.soto101@correo.cl', '+56 9 8765 4321', 'Santiago', 'Chile', '2025-06-20');`,
    verifyQuery: 'SELECT id, nombre, email, telefono, ciudad, pais, fecha_registro FROM clientes ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bINSERT\\s+INTO\\b', label: 'INSERT INTO' }],
    hints: ['Lista las 7 columnas e inserta id = 101 con los datos exactos.'],
  },
  {
    id: 'ex-26',
    datasetId: 'ecommerce',
    moduleId: 'mod-7-dml',
    order: 26,
    title: 'Descuento del 10% en Accesorios',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt:
      'Aplica un 10% de descuento a todos los productos de la categoría Accesorios (categoria_id = 2), redondeando el nuevo precio a 2 decimales con ROUND(precio * 0.9, 2).',
    expectedNote: 'Sentencia UPDATE productos · Solo categoria_id = 2',
    relevantTables: ['productos'],
    starterSql: '-- Actualiza precio para categoria_id = 2\n',
    solutionSql: `UPDATE productos
SET precio = ROUND(precio * 0.9, 2)
WHERE categoria_id = 2;`,
    verifyQuery: 'SELECT id, nombre, categoria_id, precio FROM productos ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ['No olvides WHERE categoria_id = 2.'],
  },
  {
    id: 'ex-27',
    datasetId: 'ecommerce',
    moduleId: 'mod-7-dml',
    order: 27,
    title: 'Desactivar productos agotados',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: 'Marca como inactivos (activo = 0) todos los productos cuyo stock sea igual a 0.',
    expectedNote: 'Sentencia UPDATE productos · Filtro: stock = 0',
    relevantTables: ['productos'],
    starterSql: '-- Actualiza activo = 0 donde stock sea 0\n',
    solutionSql: `UPDATE productos
SET activo = 0
WHERE stock = 0;`,
    verifyQuery: 'SELECT id, nombre, stock, activo FROM productos ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ['Usa UPDATE productos SET activo = 0 WHERE stock = 0;'],
  },
  {
    id: 'ex-28',
    datasetId: 'ecommerce',
    moduleId: 'mod-7-dml',
    order: 28,
    title: 'Eliminar reseñas con calificación 1',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: 'Elimina de la tabla resenas todas las valoraciones cuya calificacion sea igual a 1.',
    expectedNote: 'Sentencia DELETE FROM resenas · Filtro: calificacion = 1',
    relevantTables: ['resenas'],
    starterSql: '-- Elimina las reseñas con calificacion = 1\n',
    solutionSql: `DELETE FROM resenas
WHERE calificacion = 1;`,
    verifyQuery: 'SELECT id, producto_id, cliente_id, calificacion FROM resenas ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bDELETE\\s+FROM\\b', label: 'DELETE FROM' }],
    hints: ['Usa DELETE FROM resenas WHERE calificacion = 1;'],
  },
  // Módulo 8 (Entrevistas)
  {
    id: 'ex-29',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 29,
    title: 'Top 2 salarios por departamento',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Clásico de entrevista (estilo LeetCode #185): usa una CTE (WITH) y DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) para obtener los 2 salarios más altos de cada departamento (ranking <= 2). Muestra: departamento, nombre, salario y ranking. Ordena por departamento ASC, ranking ASC y nombre ASC.',
    expectedNote: 'Columnas exactas: departamento, nombre, salario, ranking · Requiere WITH y DENSE_RANK() OVER',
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
    hints: ['Filtra WHERE ranking <= 2 fuera de la CTE.'],
  },
  {
    id: 'ex-30',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 30,
    title: 'Crecimiento de ventas mes a mes (MoM %)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      "Para los pedidos no cancelados (estado != 'cancelado'), calcula ventas_mes (strftime('%Y-%m', fecha)), ventas_mes_anterior con LAG(ventas_mes) OVER (ORDER BY mes) y variacion_pct con ROUND((ventas_mes - ventas_mes_anterior) * 100.0 / ventas_mes_anterior, 2). Ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, ventas_mes, ventas_mes_anterior, variacion_pct · Requiere LAG() OVER',
    relevantTables: ['pedidos'],
    starterSql: '-- Paso 1: agrupa ventas mensuales en una CTE\n-- Paso 2: calcula ventas_mes_anterior con LAG()\n',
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
    hints: ['Usa 100.0 para evitar división entera en SQLite.'],
  },
  {
    id: 'ex-31',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 31,
    title: 'Participación porcentual por categoría (% del total)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      "Usando pedidos no cancelados (estado != 'cancelado'), une detalle_pedidos, pedidos, productos y categorias para calcular ingresos (ROUND(SUM(dp.cantidad * dp.precio_unitario), 2)) y porcentaje_total (ROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2)). Muestra: categoria, ingresos y porcentaje_total. Ordena por ingresos DESC y categoria ASC.",
    expectedNote: 'Columnas exactas: categoria, ingresos, porcentaje_total · Requiere OVER (...)',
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
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'una función de ventana OVER (...)' }],
    hints: ['Usa SUM(ingresos) OVER () como denominador.'],
  },
  {
    id: 'ex-32',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 32,
    title: 'Tabla pivote de pedidos por país y estado',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Crea un resumen pivote por país usando LEFT JOIN de clientes a pedidos y agregación condicional (SUM(CASE WHEN ... THEN 1 ELSE 0 END)). Muestra: pais, entregados, en_proceso (enviado o pendiente) y cancelados. Ordena por pais ASC.',
    expectedNote: 'Columnas exactas: pais, entregados, en_proceso, cancelados · Requiere CASE y GROUP BY',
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
    hints: ['Usa ELSE 0 dentro de cada CASE para evitar NULL.'],
  },
  {
    id: 'ex-33',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 33,
    title: 'Días entre compras consecutivas',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      "Para pedidos no cancelados (estado != 'cancelado'), une pedidos con clientes y usa LAG(p.fecha) OVER (PARTITION BY p.cliente_id ORDER BY p.fecha ASC, p.id ASC) para obtener fecha_anterior. Conserva filas con fecha_anterior IS NOT NULL y calcula dias_entre_pedidos con CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER). Muestra: cliente, fecha_anterior, fecha_actual y dias_entre_pedidos. Ordena por cliente ASC y fecha_actual ASC.",
    expectedNote: 'Columnas exactas: cliente, fecha_anterior, fecha_actual, dias_entre_pedidos · Requiere LAG() y julianday()',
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
    hints: ['Convierte la diferencia de julianday() a entero con CAST(... AS INTEGER).'],
  },
  {
    id: 'ex-34',
    datasetId: 'ecommerce',
    moduleId: 'mod-8-entrevistas',
    order: 34,
    title: 'Productos comprados juntos frecuentemente',
    difficulty: 'avanzado',
    kind: 'select',
    prompt:
      'Análisis de cesta (Market Basket): haz un Self-Join sobre detalle_pedidos (a.pedido_id = b.pedido_id AND a.producto_id < b.producto_id) y únelo con productos dos veces. Muestra solo los pares comprados juntos en al menos 2 pedidos distintos (HAVING COUNT(DISTINCT a.pedido_id) >= 2): producto_a, producto_b y veces_juntos. Ordena por veces_juntos DESC, producto_a ASC y producto_b ASC.',
    expectedNote: 'Columnas exactas: producto_a, producto_b, veces_juntos · Requiere JOIN y HAVING',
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
    hints: ['La condición a.producto_id < b.producto_id evita pares duplicados o consigo mismo.'],
  },
];

export const ECOMMERCE_DATASET: DatasetContent = {
  meta: ECOMMERCE_META,
  theoryExamples: ECOMMERCE_THEORY_EXAMPLES,
  exercises: ECOMMERCE_EXERCISES,
};
