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

const STREAMING_SCHEMA: TableMeta[] = [
  {
    name: 'planes',
    description: 'Planes de suscripción disponibles en la plataforma de música.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'precio_mensual', type: 'REAL' },
      { name: 'calidad_audio', type: 'TEXT' },
      { name: 'max_dispositivos', type: 'INTEGER' },
      { name: 'activo', type: 'INTEGER' },
    ],
  },
  {
    name: 'usuarios',
    description: 'Oyentes registrados con su plan y país de origen.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'email', type: 'TEXT' },
      { name: 'telefono', type: 'TEXT', nullable: true },
      { name: 'pais', type: 'TEXT' },
      { name: 'plan_id', type: 'INTEGER', fk: 'planes.id' },
      { name: 'fecha_registro', type: 'TEXT' },
    ],
  },
  {
    name: 'artistas',
    description: 'Artistas y bandas con género, oyentes mensuales y mentor.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'genero', type: 'TEXT' },
      { name: 'pais', type: 'TEXT' },
      { name: 'oyentes_mensuales', type: 'INTEGER' },
      { name: 'verificado', type: 'INTEGER' },
      { name: 'mentor_id', type: 'INTEGER', fk: 'artistas.id', nullable: true },
    ],
  },
  {
    name: 'canciones',
    description: 'Catálogo de canciones con duración, año y contenido explícito.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'titulo', type: 'TEXT' },
      { name: 'artista_id', type: 'INTEGER', fk: 'artistas.id' },
      { name: 'duracion_seg', type: 'INTEGER' },
      { name: 'anio_lanzamiento', type: 'INTEGER' },
      { name: 'explicita', type: 'INTEGER' },
    ],
  },
  {
    name: 'reproducciones',
    description: 'Historial de escuchas por usuario, canción y dispositivo.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'usuario_id', type: 'INTEGER', fk: 'usuarios.id' },
      { name: 'cancion_id', type: 'INTEGER', fk: 'canciones.id' },
      { name: 'fecha', type: 'TEXT' },
      { name: 'segundos_escuchados', type: 'INTEGER' },
      { name: 'dispositivo', type: 'TEXT' },
    ],
  },
  {
    name: 'suscripciones',
    description: 'Movimientos y cobros mensuales de suscripciones.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'usuario_id', type: 'INTEGER', fk: 'usuarios.id' },
      { name: 'plan_id', type: 'INTEGER', fk: 'planes.id' },
      { name: 'fecha_inicio', type: 'TEXT' },
      { name: 'estado', type: 'TEXT' },
      { name: 'monto_pagado', type: 'REAL' },
    ],
  },
];

const PLAN_BASES = ['Gratis', 'Básico', 'Estándar', 'Plus', 'Familiar', 'Dúo', 'Estudiante', 'HiFi', 'Studio', 'Anual'];
const AUDIO_QUALITIES = ['estandar', 'alta', 'lossless'] as const;
const GENRES = ['Pop', 'Rock', 'Urbano', 'Electrónica', 'Indie'] as const;
const DEVICES = ['movil', 'web', 'escritorio', 'altavoz'] as const;

const ARTIST_WORDS_A = [
  'Luna', 'Sombra', 'Fuego', 'Brisa', 'Pulso', 'Eco', 'Norte', 'Cielo', 'Ritmo', 'Mar',
  'Estrella', 'Viento', 'Onda', 'Sol', 'Neón', 'Nube', 'Faro', 'Ruta', 'Luz', 'Alma',
];
const ARTIST_WORDS_B = [
  'Azul', 'Nocturna', 'Salvaje', 'Solar', 'Eléctrico', 'Dorada', 'Libre', 'Sur', 'Moderna', 'Polar',
];
const SONG_TITLES = [
  'Noche de Cristal', 'Camino al Mar', 'Latido Fuerte', 'Vuelo en Neón', 'Ciudad Dormida',
  'Verano Eterno', 'Eco del Viento', 'Fuego Lento', 'Luces de Neón', 'Río de Plata',
  'Horizonte', 'Sin Gravedad', 'Mirada Perdida', 'Pulso de Medianoche', 'Sombra y Luz',
  'Bajo la Lluvia', 'Estación Central', 'Ritmo del Sur', 'Días de Sol', 'Al Amanecer',
];

function buildStreamingSeedSql(): string {
  const rng = createRng(202502);
  const lines: string[] = [
    'PRAGMA foreign_keys = ON;',
    `CREATE TABLE planes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  precio_mensual REAL NOT NULL,
  calidad_audio TEXT NOT NULL,
  max_dispositivos INTEGER NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1
);`,
    `CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefono TEXT,
  pais TEXT NOT NULL,
  plan_id INTEGER NOT NULL,
  fecha_registro TEXT NOT NULL,
  FOREIGN KEY (plan_id) REFERENCES planes(id)
);`,
    `CREATE TABLE artistas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  genero TEXT NOT NULL,
  pais TEXT NOT NULL,
  oyentes_mensuales INTEGER NOT NULL,
  verificado INTEGER NOT NULL DEFAULT 1,
  mentor_id INTEGER,
  FOREIGN KEY (mentor_id) REFERENCES artistas(id)
);`,
    `CREATE TABLE canciones (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  artista_id INTEGER NOT NULL,
  duracion_seg INTEGER NOT NULL,
  anio_lanzamiento INTEGER NOT NULL,
  explicita INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (artista_id) REFERENCES artistas(id)
);`,
    `CREATE TABLE reproducciones (
  id INTEGER PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  cancion_id INTEGER NOT NULL,
  fecha TEXT NOT NULL,
  segundos_escuchados INTEGER NOT NULL,
  dispositivo TEXT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (cancion_id) REFERENCES canciones(id)
);`,
    `CREATE TABLE suscripciones (
  id INTEGER PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  plan_id INTEGER NOT NULL,
  fecha_inicio TEXT NOT NULL,
  estado TEXT NOT NULL,
  monto_pagado REAL NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (plan_id) REFERENCES planes(id)
);`,
  ];

  // 1. Planes (100 rows)
  const planPrices = new Map<number, number>();
  const planValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const base = PLAN_BASES[(i - 1) % PLAN_BASES.length];
    const edition = Math.floor((i - 1) / PLAN_BASES.length) + 1;
    const name = edition === 1 ? base : `${base} Ed. ${edition}`;
    const price = i === 1 ? 0 : round2(3.99 + ((i - 1) % 12) * 2.25 + (edition - 1) * 0.5);
    planPrices.set(i, price);
    const quality = AUDIO_QUALITIES[i % AUDIO_QUALITIES.length];
    const maxDev = (i % 6) + 1;
    const activo = i % 11 === 0 ? 0 : 1;
    planValues.push(`(${i}, ${sqlStr(name)}, ${price}, ${sqlStr(quality)}, ${maxDev}, ${activo})`);
  }
  lines.push(`INSERT INTO planes (id, nombre, precio_mensual, calidad_audio, max_dispositivos, activo) VALUES\n${planValues.join(',\n')};`);

  // 2. Usuarios (100 rows) — ids 91..100 without plays; ~12 telefono NULL
  const userValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const first = PERSON_FIRST_NAMES[(i * 3) % PERSON_FIRST_NAMES.length];
    const last = PERSON_LAST_NAMES[(i * 5 + 2) % PERSON_LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    const cInfo = SPANISH_COUNTRIES[(i + 1) % SPANISH_COUNTRIES.length];
    const email = `${stripAccents(first)}.${stripAccents(last)}${i}@stream.${cInfo.ext}`;
    const telefono =
      i % 8 === 0 || i === 5
        ? 'NULL'
        : sqlStr(`${cInfo.dial} 6${String(15 + (i % 80)).padStart(2, '0')} ${String(200 + (i * 9) % 799)} ${String(100 + (i * 11) % 899)}`);
    const planId = ((i - 1) % 10) + 1;
    const regYear = i <= 60 ? 2024 : 2025;
    const regMonth = ((i * 2) % (regYear === 2024 ? 12 : 4)) + 1;
    const regDay = ((i * 4) % 27) + 1;
    userValues.push(
      `(${i}, ${sqlStr(fullName)}, ${sqlStr(email)}, ${telefono}, ${sqlStr(cInfo.country)}, ${planId}, ${sqlStr(formatIsoDate(regYear, regMonth, regDay))})`
    );
  }
  lines.push(`INSERT INTO usuarios (id, nombre, email, telefono, pais, plan_id, fecha_registro) VALUES\n${userValues.join(',\n')};`);

  // 3. Artistas (100 rows) — id 1 mentor_id NULL; unique oyentes_mensuales per genero
  const artistValues: string[] = [];
  const genreCounter: Record<string, number> = {};
  for (let i = 1; i <= 100; i++) {
    const genre = GENRES[(i - 1) % GENRES.length];
    const slot = genreCounter[genre] ?? 0;
    genreCounter[genre] = slot + 1;
    const name =
      i === 1
        ? 'Luna Azul'
        : `${ARTIST_WORDS_A[(i - 1) % ARTIST_WORDS_A.length]} ${ARTIST_WORDS_B[Math.floor((i - 1) / 10) % ARTIST_WORDS_B.length]} ${i <= 20 ? '' : `#${i}`}`.trim();
    const country = pick(SPANISH_COUNTRIES, i + 2).country;
    // Strictly descending unique listeners inside every genre
    const oyentes = 4200000 - slot * 165000 - (genre.length * 1000);
    const verificado = i % 9 === 0 ? 0 : 1;
    const mentorId = i === 1 ? 'NULL' : i <= 5 ? 1 : ((i - 2) % 5) + 1;
    artistValues.push(
      `(${i}, ${sqlStr(name)}, ${sqlStr(genre)}, ${sqlStr(country)}, ${oyentes}, ${verificado}, ${mentorId})`
    );
  }
  lines.push(`INSERT INTO artistas (id, nombre, genero, pais, oyentes_mensuales, verificado, mentor_id) VALUES\n${artistValues.join(',\n')};`);

  // 4. Canciones (100 rows) — artists 1..25 (4 songs each); strictly unique duration per artist; ids 95..100 never played
  const songValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const artistId = ((i - 1) % 25) + 1;
    const slot = Math.floor((i - 1) / 25); // 0..3
    const baseTitle = SONG_TITLES[(i - 1) % SONG_TITLES.length];
    const title = i <= 20 ? baseTitle : `${baseTitle} (${i})`;
    const duracion = 135 + slot * 47 + (artistId % 17) * 3;
    const anio = 2016 + ((i + artistId) % 10);
    const explicita = i % 6 === 0 ? 1 : 0;
    songValues.push(`(${i}, ${sqlStr(title)}, ${artistId}, ${duracion}, ${anio}, ${explicita})`);
  }
  lines.push(`INSERT INTO canciones (id, titulo, artista_id, duracion_seg, anio_lanzamiento, explicita) VALUES\n${songValues.join(',\n')};`);

  // 5. Reproducciones (100 rows) — users 1..90 only (91..100 zero plays); songs 1..94 only (95..100 never played)
  // Force co-listening pairs for users 1..6: (song 1 & song 2) and users 7..10: (song 3 & song 4)
  const playValues: string[] = [];
  let playId = 1;
  for (let u = 1; u <= 6; u++) {
    playValues.push(`(${playId++}, ${u}, 1, ${sqlStr(formatIsoDate(2025, (u % 3) + 1, 5 + u))}, ${180 + u * 5}, 'movil')`);
    playValues.push(`(${playId++}, ${u}, 2, ${sqlStr(formatIsoDate(2025, (u % 3) + 1, 8 + u))}, ${160 + u * 4}, 'web')`);
  }
  for (let u = 7; u <= 10; u++) {
    playValues.push(`(${playId++}, ${u}, 3, ${sqlStr(formatIsoDate(2025, 2, u))}, ${190 + u}, 'escritorio')`);
    playValues.push(`(${playId++}, ${u}, 4, ${sqlStr(formatIsoDate(2025, 3, u))}, ${175 + u}, 'altavoz')`);
  }
  while (playId <= 100) {
    // Cover users 11..90 cleanly (80 users left, 80 rows left from id 21..100!)
    const userId = playId <= 100 ? 11 + (playId - 21) : 1;
    const songId = ((playId * 7) % 94) + 1;
    const month = ((playId - 1) % 6) + 1;
    const day = ((playId * 3) % 27) + 1;
    const secs = 45 + Math.floor(rng() * 210);
    const device = pick(DEVICES, playId);
    playValues.push(
      `(${playId}, ${userId}, ${songId}, ${sqlStr(formatIsoDate(2025, month, day))}, ${secs}, ${sqlStr(device)})`
    );
    playId++;
  }
  lines.push(`INSERT INTO reproducciones (id, usuario_id, cancion_id, fecha, segundos_escuchados, dispositivo) VALUES\n${playValues.join(',\n')};`);

  // 6. Suscripciones (100 rows) — spanning Jan..Jun 2025 with repeat users
  const subValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const userId = i <= 60 ? ((i - 1) % 30) + 1 : 31 + ((i - 61) % 60);
    const planId = ((i * 2) % 10) + 1;
    const month = ((i - 1) % 6) + 1;
    const day = ((i * 4) % 27) + 1;
    const estado =
      i > 82 ? 'cancelada' : i % 9 === 0 ? 'pausada' : i % 7 === 0 ? 'prueba' : 'activa';
    const monto = estado === 'prueba' ? 0 : planPrices.get(planId)!;
    subValues.push(
      `(${i}, ${userId}, ${planId}, ${sqlStr(formatIsoDate(2025, month, day))}, ${sqlStr(estado)}, ${monto})`
    );
  }
  lines.push(`INSERT INTO suscripciones (id, usuario_id, plan_id, fecha_inicio, estado, monto_pagado) VALUES\n${subValues.join(',\n')};`);

  return lines.join('\n\n');
}

export const STREAMING_META: DatasetMeta = {
  id: 'streaming',
  name: 'Streaming de Música',
  shortName: 'Streaming',
  description:
    'Plataforma tipo Spotify con planes, usuarios, artistas con mentores, canciones, reproducciones y suscripciones (6 tablas × 100 filas).',
  badge: '600 filas',
  defaultTable: 'canciones',
  schemaMeta: STREAMING_SCHEMA,
  codeMirrorSchema: buildCodeMirrorSchema(STREAMING_SCHEMA),
  allowedTableNames: new Set(STREAMING_SCHEMA.map((t) => t.name)),
  relationships: [
    { from: 'usuarios', to: 'planes', label: 'plan_id → id' },
    { from: 'canciones', to: 'artistas', label: 'artista_id → id' },
    { from: 'reproducciones', to: 'usuarios', label: 'usuario_id → id' },
    { from: 'reproducciones', to: 'canciones', label: 'cancion_id → id' },
    { from: 'suscripciones', to: 'usuarios', label: 'usuario_id → id' },
    { from: 'artistas', to: 'artistas', label: 'mentor_id → id (Self)' },
  ],
  buildSeedSql: buildStreamingSeedSql,
};

const STREAMING_THEORY_EXAMPLES: Record<string, TheoryExample[][]> = {
  'mod-1-select': [
    [
      {
        label: 'Ver usuarios y países',
        description: 'Proyecta dos columnas de la tabla usuarios.',
        sql: 'SELECT nombre, email, pais\nFROM usuarios\nLIMIT 10;',
      },
      {
        label: 'Usar alias en canciones',
        description: 'Convierte duración a minutos con alias.',
        sql: 'SELECT titulo AS cancion, ROUND(duracion_seg / 60.0, 2) AS minutos\nFROM canciones\nLIMIT 5;',
      },
    ],
    [
      {
        label: 'Géneros musicales distintos',
        description: 'Elimina duplicados y ordena alfabéticamente.',
        sql: 'SELECT DISTINCT genero\nFROM artistas\nORDER BY genero ASC;',
      },
      {
        label: 'Top 5 artistas con más oyentes',
        description: 'Ordena de mayor a menor oyentes mensuales.',
        sql: 'SELECT nombre, genero, oyentes_mensuales\nFROM artistas\nORDER BY oyentes_mensuales DESC\nLIMIT 5;',
      },
    ],
  ],
  'mod-2-where': [
    [
      {
        label: 'Canciones recientes y largas',
        description: 'Combina dos condiciones con AND.',
        sql: 'SELECT titulo, anio_lanzamiento, duracion_seg\nFROM canciones\nWHERE anio_lanzamiento >= 2022 AND duracion_seg > 200\nORDER BY duracion_seg DESC\nLIMIT 10;',
      },
      {
        label: 'Artistas de Pop o Rock',
        description: 'Filtra múltiples valores con IN.',
        sql: "SELECT nombre, genero, pais\nFROM artistas\nWHERE genero IN ('Pop', 'Rock')\nLIMIT 10;",
      },
    ],
    [
      {
        label: 'Canciones con "Neón" o "Sol"',
        description: 'Búsqueda textual con LIKE.',
        sql: "SELECT titulo, anio_lanzamiento\nFROM canciones\nWHERE titulo LIKE '%Neón%' OR titulo LIKE '%Sol%'\nLIMIT 10;",
      },
      {
        label: 'Usuarios sin teléfono',
        description: 'Filtra valores ausentes con IS NULL.',
        sql: 'SELECT nombre, email, pais\nFROM usuarios\nWHERE telefono IS NULL\nLIMIT 10;',
      },
    ],
  ],
  'mod-3-group-by': [
    [
      {
        label: 'Resumen global de reproducciones',
        description: 'Agrega toda la tabla reproducciones.',
        sql: 'SELECT\n  COUNT(*) AS total_escuchas,\n  ROUND(AVG(segundos_escuchados), 2) AS promedio_seg,\n  SUM(segundos_escuchados) AS total_segundos\nFROM reproducciones;',
      },
      {
        label: 'Artistas por género',
        description: 'Cuenta y promedia oyentes por género.',
        sql: 'SELECT genero, COUNT(*) AS artistas, ROUND(AVG(oyentes_mensuales), 0) AS media_oyentes\nFROM artistas\nGROUP BY genero\nORDER BY media_oyentes DESC;',
      },
    ],
    [
      {
        label: 'Dispositivos con más de 20 escuchas',
        description: 'Filtra grupos agregados con HAVING.',
        sql: 'SELECT dispositivo, COUNT(*) AS escuchas\nFROM reproducciones\nGROUP BY dispositivo\nHAVING COUNT(*) > 20\nORDER BY escuchas DESC;',
      },
    ],
  ],
  'mod-4-joins': [
    [
      {
        label: 'Canciones con artista y género',
        description: 'Combina canciones y artistas con INNER JOIN.',
        sql: 'SELECT c.titulo, a.nombre AS artista, a.genero\nFROM canciones c\nINNER JOIN artistas a ON c.artista_id = a.id\nORDER BY a.oyentes_mensuales DESC\nLIMIT 10;',
      },
    ],
    [
      {
        label: 'Canciones nunca reproducidas',
        description: 'Detecta ausencias con LEFT JOIN + IS NULL.',
        sql: 'SELECT c.id, c.titulo\nFROM canciones c\nLEFT JOIN reproducciones r ON c.id = r.cancion_id\nWHERE r.id IS NULL\nORDER BY c.id ASC;',
      },
    ],
  ],
  'mod-5-subqueries-case': [
    [
      {
        label: 'Artistas sobre el promedio de oyentes',
        description: 'Subconsulta escalar en WHERE.',
        sql: 'SELECT nombre, genero, oyentes_mensuales\nFROM artistas\nWHERE oyentes_mensuales > (SELECT AVG(oyentes_mensuales) FROM artistas)\nORDER BY oyentes_mensuales DESC\nLIMIT 10;',
      },
      {
        label: 'Artistas con canciones explícitas',
        description: 'Subconsulta de lista con IN.',
        sql: 'SELECT nombre, genero\nFROM artistas\nWHERE id IN (SELECT artista_id FROM canciones WHERE explicita = 1)\nORDER BY nombre ASC\nLIMIT 10;',
      },
    ],
    [
      {
        label: 'Clasificar canciones por duración',
        description: 'Etiquetas condicionales con CASE WHEN.',
        sql: "SELECT titulo, duracion_seg,\n  CASE\n    WHEN duracion_seg < 180 THEN 'Corta'\n    WHEN duracion_seg <= 240 THEN 'Media'\n    ELSE 'Larga'\n  END AS formato\nFROM canciones\nLIMIT 10;",
      },
    ],
  ],
  'mod-6-ctes-window': [
    [
      {
        label: 'Géneros con media > 2.5M oyentes',
        description: 'Resumen en CTE y filtro externo.',
        sql: 'WITH por_genero AS (\n  SELECT genero, ROUND(AVG(oyentes_mensuales), 0) AS media\n  FROM artistas\n  GROUP BY genero\n)\nSELECT genero, media\nFROM por_genero\nWHERE media > 2500000\nORDER BY media DESC;',
      },
    ],
    [
      {
        label: 'Brecha frente al artista #1',
        description: 'Usa MAX() OVER () sin colapsar filas.',
        sql: 'SELECT nombre, oyentes_mensuales,\n  MAX(oyentes_mensuales) OVER () - oyentes_mensuales AS diferencia\nFROM artistas\nORDER BY oyentes_mensuales DESC\nLIMIT 10;',
      },
    ],
  ],
  'mod-7-dml': [
    [
      {
        label: 'Insertar un nuevo plan',
        description: 'Añade plan 101 y verifica al instante.',
        sql: "INSERT INTO planes (id, nombre, precio_mensual, calidad_audio, max_dispositivos, activo)\nVALUES (101, 'Master Audio', 19.99, 'lossless', 6, 1);\n\nSELECT * FROM planes WHERE id >= 99 ORDER BY id;",
      },
    ],
    [
      {
        label: 'Activar verificación en artistas de Pop',
        description: 'Actualiza con WHERE y muestra el resultado.',
        sql: "UPDATE artistas\nSET verificado = 1\nWHERE genero = 'Pop';\n\nSELECT id, nombre, genero, verificado FROM artistas WHERE genero = 'Pop' LIMIT 10;",
      },
    ],
  ],
  'mod-8-entrevistas': [
    [
      {
        label: 'Top 2 artistas por género',
        description: 'Patrón Top-N con CTE y DENSE_RANK().',
        sql: 'WITH rk_artistas AS (\n  SELECT genero, nombre, oyentes_mensuales,\n    DENSE_RANK() OVER (PARTITION BY genero ORDER BY oyentes_mensuales DESC) AS rk\n  FROM artistas\n)\nSELECT genero, nombre, oyentes_mensuales, rk\nFROM rk_artistas\nWHERE rk <= 2\nORDER BY genero ASC, rk ASC;',
      },
      {
        label: 'Comparar suscripciones consecutivas por usuario',
        description: 'Usa LAG() particionado por usuario.',
        sql: "SELECT u.nombre, s.fecha_inicio, s.monto_pagado,\n  LAG(s.monto_pagado) OVER (PARTITION BY s.usuario_id ORDER BY s.fecha_inicio ASC, s.id ASC) AS monto_previo\nFROM suscripciones s\nINNER JOIN usuarios u ON s.usuario_id = u.id\nWHERE s.estado != 'cancelada'\nORDER BY u.nombre ASC, s.fecha_inicio ASC\nLIMIT 12;",
      },
    ],
    [
      {
        label: 'Pivote de canciones explícitas vs limpias',
        description: 'Usa agregación condicional con SUM(CASE WHEN).',
        sql: 'SELECT a.genero,\n  SUM(CASE WHEN c.explicita = 1 THEN 1 ELSE 0 END) AS explicitas,\n  SUM(CASE WHEN c.explicita = 0 THEN 1 ELSE 0 END) AS limpias\nFROM artistas a\nINNER JOIN canciones c ON a.id = c.artista_id\nGROUP BY a.genero\nORDER BY a.genero ASC;',
      },
      {
        label: 'Días desde registro hasta primera escucha',
        description: 'Diferencia de fechas con julianday().',
        sql: 'SELECT u.nombre, u.fecha_registro, MIN(r.fecha) AS primera_escucha,\n  CAST(julianday(MIN(r.fecha)) - julianday(u.fecha_registro) AS INTEGER) AS dias\nFROM usuarios u\nINNER JOIN reproducciones r ON u.id = r.usuario_id\nGROUP BY u.id, u.nombre, u.fecha_registro\nORDER BY dias ASC\nLIMIT 10;',
      },
    ],
  ],
};

const STREAMING_EXERCISES: Exercise[] = [
  // Módulo 1
  {
    id: 'streaming-ex-01',
    datasetId: 'streaming',
    moduleId: 'mod-1-select',
    order: 1,
    title: 'Alias de usuarios y país',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Muestra todos los usuarios con los alias exactos: oyente (nombre), correo (email) y pais. Ordena por oyente ASC.',
    expectedNote: 'Columnas exactas: oyente, correo, pais · Orden: oyente ASC',
    relevantTables: ['usuarios'],
    starterSql: '-- Consulta la tabla usuarios con alias\n',
    solutionSql: `SELECT nombre AS oyente, email AS correo, pais
FROM usuarios
ORDER BY oyente ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Usa AS oyente y AS correo en SELECT.'],
  },
  {
    id: 'streaming-ex-02',
    datasetId: 'streaming',
    moduleId: 'mod-1-select',
    order: 2,
    title: 'Géneros musicales únicos',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Devuelve la lista sin duplicados de géneros (columna genero) de la tabla artistas, ordenada alfabéticamente.',
    expectedNote: 'Columna exacta: genero · Sin duplicados · Orden: genero ASC',
    relevantTables: ['artistas'],
    starterSql: '-- Usa SELECT DISTINCT\n',
    solutionSql: `SELECT DISTINCT genero
FROM artistas
ORDER BY genero ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Usa SELECT DISTINCT genero FROM artistas ORDER BY genero ASC.'],
  },
  {
    id: 'streaming-ex-03',
    datasetId: 'streaming',
    moduleId: 'mod-1-select',
    order: 3,
    title: 'Top 5 canciones más largas',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Lista las 5 canciones con mayor duración mostrando titulo y duracion_seg, ordenadas por duracion_seg DESC y titulo ASC.',
    expectedNote: 'Columnas exactas: titulo, duracion_seg · Máximo 5 filas',
    relevantTables: ['canciones'],
    starterSql: '-- Ordena por duracion_seg DESC y usa LIMIT 5\n',
    solutionSql: `SELECT titulo, duracion_seg
FROM canciones
ORDER BY duracion_seg DESC, titulo ASC
LIMIT 5;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Añade LIMIT 5 al final de tu consulta ordenada.'],
  },
  {
    id: 'streaming-ex-04',
    datasetId: 'streaming',
    moduleId: 'mod-1-select',
    order: 4,
    title: 'Duración de canciones en minutos',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Muestra titulo, duracion_seg y duracion_min calculada como ROUND(duracion_seg / 60.0, 2). Ordena por duracion_min DESC y titulo ASC.',
    expectedNote: 'Columnas exactas: titulo, duracion_seg, duracion_min · Orden: duracion_min DESC, titulo ASC',
    relevantTables: ['canciones'],
    starterSql: '-- Divide entre 60.0 para evitar división entera\n',
    solutionSql: `SELECT
  titulo,
  duracion_seg,
  ROUND(duracion_seg / 60.0, 2) AS duracion_min
FROM canciones
ORDER BY duracion_min DESC, titulo ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Usa 60.0 (con decimal) dentro de ROUND(duracion_seg / 60.0, 2).'],
  },
  // Módulo 2
  {
    id: 'streaming-ex-05',
    datasetId: 'streaming',
    moduleId: 'mod-2-where',
    order: 5,
    title: 'Planes activos en rango de precio',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Filtra los planes activos (activo = 1) con precio_mensual entre 5 y 15 inclusive. Muestra nombre, precio_mensual y calidad_audio, ordenados por precio_mensual ASC y nombre ASC.',
    expectedNote: 'Columnas: nombre, precio_mensual, calidad_audio · Orden: precio_mensual ASC, nombre ASC',
    relevantTables: ['planes'],
    starterSql: '-- Usa activo = 1 AND precio_mensual BETWEEN 5 AND 15\n',
    solutionSql: `SELECT nombre, precio_mensual, calidad_audio
FROM planes
WHERE activo = 1
  AND precio_mensual BETWEEN 5 AND 15
ORDER BY precio_mensual ASC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['BETWEEN incluye los extremos 5 y 15.'],
  },
  {
    id: 'streaming-ex-06',
    datasetId: 'streaming',
    moduleId: 'mod-2-where',
    order: 6,
    title: 'Suscripciones canceladas o pausadas',
    difficulty: 'basico',
    kind: 'select',
    prompt: "Usa IN para obtener las suscripciones con estado 'cancelada' o 'pausada'. Muestra id, fecha_inicio, estado y monto_pagado, ordenados por fecha_inicio DESC e id ASC.",
    expectedNote: 'Columnas: id, fecha_inicio, estado, monto_pagado · Requiere IN',
    relevantTables: ['suscripciones'],
    starterSql: '-- Usa WHERE estado IN (...)\n',
    solutionSql: `SELECT id, fecha_inicio, estado, monto_pagado
FROM suscripciones
WHERE estado IN ('cancelada', 'pausada')
ORDER BY fecha_inicio DESC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIN\\b', label: 'el operador IN' }],
    hints: ["WHERE estado IN ('cancelada', 'pausada')."],
  },
  {
    id: 'streaming-ex-07',
    datasetId: 'streaming',
    moduleId: 'mod-2-where',
    order: 7,
    title: 'Búsqueda de usuarios por dominio o inicial',
    difficulty: 'basico',
    kind: 'select',
    prompt: "Lista usuarios cuyo email termine en '.mx' o cuyo nombre empiece por 'L'. Muestra nombre, email y pais, ordenados por nombre ASC e id ASC.",
    expectedNote: 'Columnas: nombre, email, pais · Requiere LIKE',
    relevantTables: ['usuarios'],
    starterSql: '-- Usa LIKE con %\n',
    solutionSql: `SELECT nombre, email, pais
FROM usuarios
WHERE email LIKE '%.mx' OR nombre LIKE 'L%'
ORDER BY nombre ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLIKE\\b', label: 'el operador LIKE' }],
    hints: ["Combina email LIKE '%.mx' OR nombre LIKE 'L%'."],
  },
  {
    id: 'streaming-ex-08',
    datasetId: 'streaming',
    moduleId: 'mod-2-where',
    order: 8,
    title: 'Usuarios sin teléfono registrado',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Encuentra los usuarios cuyo telefono sea NULL. Muestra nombre, email y pais, ordenados por nombre ASC e id ASC.',
    expectedNote: 'Columnas: nombre, email, pais · Requiere IS NULL',
    relevantTables: ['usuarios'],
    starterSql: '-- Usa WHERE telefono IS NULL\n',
    solutionSql: `SELECT nombre, email, pais
FROM usuarios
WHERE telefono IS NULL
ORDER BY nombre ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIS\\s+NULL\\b', label: 'IS NULL' }],
    hints: ['Usa IS NULL, nunca = NULL.'],
  },
  // Módulo 3
  {
    id: 'streaming-ex-09',
    datasetId: 'streaming',
    moduleId: 'mod-3-group-by',
    order: 9,
    title: 'Métricas de suscripciones activas',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Para suscripciones con estado = 'activa', calcula: total_activas (COUNT), ingresos_totales (ROUND(SUM(monto_pagado), 2)) y pago_promedio (ROUND(AVG(monto_pagado), 2)).",
    expectedNote: 'Columnas exactas: total_activas, ingresos_totales, pago_promedio',
    relevantTables: ['suscripciones'],
    starterSql: "-- Agrega solo las suscripciones con estado = 'activa'\n",
    solutionSql: `SELECT
  COUNT(*) AS total_activas,
  ROUND(SUM(monto_pagado), 2) AS ingresos_totales,
  ROUND(AVG(monto_pagado), 2) AS pago_promedio
FROM suscripciones
WHERE estado = 'activa';`,
    orderMatters: false,
    checkColumnNames: true,
    hints: ["Filtra primero con WHERE estado = 'activa'."],
  },
  {
    id: 'streaming-ex-10',
    datasetId: 'streaming',
    moduleId: 'mod-3-group-by',
    order: 10,
    title: 'Oyentes promedio por género',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Agrupa artistas por genero y muestra: genero, total_artistas y oyentes_promedio (ROUND(AVG(oyentes_mensuales), 2)). Ordena por oyentes_promedio DESC.',
    expectedNote: 'Columnas exactas: genero, total_artistas, oyentes_promedio · Requiere GROUP BY',
    relevantTables: ['artistas'],
    starterSql: '-- Agrupa artistas por genero\n',
    solutionSql: `SELECT
  genero,
  COUNT(*) AS total_artistas,
  ROUND(AVG(oyentes_mensuales), 2) AS oyentes_promedio
FROM artistas
GROUP BY genero
ORDER BY oyentes_promedio DESC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' }],
    hints: ['Usa GROUP BY genero y ROUND(AVG(oyentes_mensuales), 2).'],
  },
  {
    id: 'streaming-ex-11',
    datasetId: 'streaming',
    moduleId: 'mod-3-group-by',
    order: 11,
    title: 'Usuarios con varias suscripciones (HAVING)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Encuentra los usuario_id con más de 1 fila en suscripciones. Muestra: usuario_id, total_suscripciones y total_pagado (ROUND(SUM(monto_pagado), 2)). Ordena por total_suscripciones DESC, total_pagado DESC y usuario_id ASC.',
    expectedNote: 'Columnas exactas: usuario_id, total_suscripciones, total_pagado · Requiere HAVING',
    relevantTables: ['suscripciones'],
    starterSql: '-- Agrupa por usuario_id y filtra con HAVING COUNT(*) > 1\n',
    solutionSql: `SELECT
  usuario_id,
  COUNT(*) AS total_suscripciones,
  ROUND(SUM(monto_pagado), 2) AS total_pagado
FROM suscripciones
GROUP BY usuario_id
HAVING COUNT(*) > 1
ORDER BY total_suscripciones DESC, total_pagado DESC, usuario_id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bHAVING\\b', label: 'HAVING' }],
    hints: ['Usa HAVING COUNT(*) > 1.'],
  },
  {
    id: 'streaming-ex-12',
    datasetId: 'streaming',
    moduleId: 'mod-3-group-by',
    order: 12,
    title: 'Escuchas por dispositivo',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Muestra cada dispositivo junto con la cantidad de escuchas (total_escuchas) y el total de minutos escuchados (ROUND(SUM(segundos_escuchados) / 60.0, 2) AS minutos_totales). Ordena por total_escuchas DESC y dispositivo ASC.',
    expectedNote: 'Columnas exactas: dispositivo, total_escuchas, minutos_totales',
    relevantTables: ['reproducciones'],
    starterSql: '-- Agrupa reproducciones por dispositivo\n',
    solutionSql: `SELECT
  dispositivo,
  COUNT(*) AS total_escuchas,
  ROUND(SUM(segundos_escuchados) / 60.0, 2) AS minutos_totales
FROM reproducciones
GROUP BY dispositivo
ORDER BY total_escuchas DESC, dispositivo ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Divide SUM(segundos_escuchados) entre 60.0.'],
  },
  // Módulo 4
  {
    id: 'streaming-ex-13',
    datasetId: 'streaming',
    moduleId: 'mod-4-joins',
    order: 13,
    title: 'Canciones con su artista y género',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Une canciones y artistas para mostrar: cancion (c.titulo), artista (a.nombre) y genero (a.genero). Ordena por genero ASC, artista ASC y cancion ASC.',
    expectedNote: 'Columnas exactas: cancion, artista, genero · Requiere JOIN',
    relevantTables: ['canciones', 'artistas'],
    starterSql: '-- Haz INNER JOIN entre canciones y artistas\n',
    solutionSql: `SELECT
  c.titulo AS cancion,
  a.nombre AS artista,
  a.genero
FROM canciones c
INNER JOIN artistas a ON c.artista_id = a.id
ORDER BY a.genero ASC, artista ASC, cancion ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
    hints: ['Relaciona canciones.artista_id = artistas.id.'],
  },
  {
    id: 'streaming-ex-14',
    datasetId: 'streaming',
    moduleId: 'mod-4-joins',
    order: 14,
    title: 'Usuarios sin reproducciones',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa LEFT JOIN para listar los usuarios que nunca han reproducido ninguna canción. Muestra nombre, email y pais, ordenados por nombre ASC e id ASC.',
    expectedNote: 'Columnas exactas: nombre, email, pais · Requiere LEFT JOIN',
    relevantTables: ['usuarios', 'reproducciones'],
    starterSql: '-- LEFT JOIN usuarios con reproducciones y WHERE r.id IS NULL\n',
    solutionSql: `SELECT
  u.nombre,
  u.email,
  u.pais
FROM usuarios u
LEFT JOIN reproducciones r ON u.id = r.usuario_id
WHERE r.id IS NULL
ORDER BY u.nombre ASC, u.id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Filtra WHERE r.id IS NULL tras el LEFT JOIN.'],
  },
  {
    id: 'streaming-ex-15',
    datasetId: 'streaming',
    moduleId: 'mod-4-joins',
    order: 15,
    title: 'Historial detallado de escuchas móviles',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Une reproducciones, usuarios, canciones y artistas para mostrar las escuchas en dispositivo = 'movil' durante '2025-01' (strftime('%Y-%m', r.fecha) = '2025-01'). Columnas: usuario, cancion, artista y segundos_escuchados. Ordena por segundos_escuchados DESC y cancion ASC.",
    expectedNote: 'Columnas exactas: usuario, cancion, artista, segundos_escuchados',
    relevantTables: ['reproducciones', 'usuarios', 'canciones', 'artistas'],
    starterSql: '-- Encadena 3 INNER JOIN para unir las cuatro tablas\n',
    solutionSql: `SELECT
  u.nombre AS usuario,
  c.titulo AS cancion,
  a.nombre AS artista,
  r.segundos_escuchados
FROM reproducciones r
INNER JOIN usuarios u ON r.usuario_id = u.id
INNER JOIN canciones c ON r.cancion_id = c.id
INNER JOIN artistas a ON c.artista_id = a.id
WHERE r.dispositivo = 'movil'
  AND strftime('%Y-%m', r.fecha) = '2025-01'
ORDER BY r.segundos_escuchados DESC, cancion ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
    hints: ["Filtra r.dispositivo = 'movil' AND strftime('%Y-%m', r.fecha) = '2025-01'."],
  },
  {
    id: 'streaming-ex-16',
    datasetId: 'streaming',
    moduleId: 'mod-4-joins',
    order: 16,
    title: 'Red de mentores entre artistas (Self-Join)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Haz LEFT JOIN de la tabla artistas consigo misma para mostrar cada artista junto a su mentor (NULL si no tiene). Columnas exactas: artista, genero y mentor. Ordena por artista ASC.',
    expectedNote: 'Columnas exactas: artista, genero, mentor · Requiere LEFT JOIN',
    relevantTables: ['artistas'],
    starterSql: '-- Usa alias a y m sobre la tabla artistas\n',
    solutionSql: `SELECT
  a.nombre AS artista,
  a.genero,
  m.nombre AS mentor
FROM artistas a
LEFT JOIN artistas m ON a.mentor_id = m.id
ORDER BY a.nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Relaciona a.mentor_id = m.id.'],
  },
  // Módulo 5
  {
    id: 'streaming-ex-17',
    datasetId: 'streaming',
    moduleId: 'mod-5-subqueries-case',
    order: 17,
    title: 'Artistas sobre el promedio de oyentes',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa una subconsulta en WHERE para listar los artistas con oyentes_mensuales estrictamente mayores al promedio global. Muestra nombre y oyentes_mensuales, ordenados por oyentes_mensuales DESC.',
    expectedNote: 'Columnas exactas: nombre, oyentes_mensuales · Requiere subconsulta',
    relevantTables: ['artistas'],
    starterSql: '-- Compara contra (SELECT AVG(oyentes_mensuales) FROM artistas)\n',
    solutionSql: `SELECT nombre, oyentes_mensuales
FROM artistas
WHERE oyentes_mensuales > (SELECT AVG(oyentes_mensuales) FROM artistas)
ORDER BY oyentes_mensuales DESC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\(\\s*SELECT\\b', label: 'una subconsulta SELECT' }],
    hints: ['Usa WHERE oyentes_mensuales > (SELECT AVG(oyentes_mensuales) FROM artistas).'],
  },
  {
    id: 'streaming-ex-18',
    datasetId: 'streaming',
    moduleId: 'mod-5-subqueries-case',
    order: 18,
    title: 'Canciones nunca escuchadas',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa NOT IN o NOT EXISTS para encontrar las canciones que no aparecen en reproducciones. Muestra id, titulo y anio_lanzamiento, ordenados por id ASC.',
    expectedNote: 'Columnas exactas: id, titulo, anio_lanzamiento · Requiere NOT IN o NOT EXISTS',
    relevantTables: ['canciones', 'reproducciones'],
    starterSql: '-- Usa NOT IN o NOT EXISTS sobre reproducciones\n',
    solutionSql: `SELECT id, titulo, anio_lanzamiento
FROM canciones
WHERE id NOT IN (SELECT DISTINCT cancion_id FROM reproducciones)
ORDER BY id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\b(NOT\\s+IN|NOT\\s+EXISTS)\\b', label: 'NOT IN o NOT EXISTS' }],
    hints: ['WHERE id NOT IN (SELECT DISTINCT cancion_id FROM reproducciones).'],
  },
  {
    id: 'streaming-ex-19',
    datasetId: 'streaming',
    moduleId: 'mod-5-subqueries-case',
    order: 19,
    title: 'Clasificación de canciones por duración',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Clasifica cada canción con CASE WHEN:\n- duracion_seg < 180 → 'Corta'\n- duracion_seg <= 240 → 'Media'\n- Mayor a 240 → 'Larga'\nMuestra titulo, duracion_seg y formato. Ordena por duracion_seg ASC y titulo ASC.",
    expectedNote: 'Columnas exactas: titulo, duracion_seg, formato · Requiere CASE',
    relevantTables: ['canciones'],
    starterSql: '-- Crea la columna formato usando CASE WHEN\n',
    solutionSql: `SELECT
  titulo,
  duracion_seg,
  CASE
    WHEN duracion_seg < 180 THEN 'Corta'
    WHEN duracion_seg <= 240 THEN 'Media'
    ELSE 'Larga'
  END AS formato
FROM canciones
ORDER BY duracion_seg ASC, titulo ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bCASE\\b', label: 'CASE WHEN' }],
    hints: ["Cuida las etiquetas exactas: 'Corta', 'Media', 'Larga'."],
  },
  {
    id: 'streaming-ex-20',
    datasetId: 'streaming',
    moduleId: 'mod-5-subqueries-case',
    order: 20,
    title: 'COALESCE y año de alta de usuarios',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Muestra todos los usuarios con: nombre, telefono (usando COALESCE para mostrar 'Sin teléfono' cuando sea NULL) y anio_registro (con strftime('%Y', fecha_registro)). Ordena por anio_registro ASC y nombre ASC.",
    expectedNote: 'Columnas exactas: nombre, telefono, anio_registro · Requiere COALESCE y strftime',
    relevantTables: ['usuarios'],
    starterSql: "-- Usa COALESCE y strftime('%Y', fecha_registro)\n",
    solutionSql: `SELECT
  nombre,
  COALESCE(telefono, 'Sin teléfono') AS telefono,
  strftime('%Y', fecha_registro) AS anio_registro
FROM usuarios
ORDER BY anio_registro ASC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bCOALESCE\\b', label: 'COALESCE' },
      { pattern: '\\bstrftime\\b', label: 'strftime' },
    ],
    hints: ["Usa COALESCE(telefono, 'Sin teléfono') AS telefono."],
  },
  // Módulo 6
  {
    id: 'streaming-ex-21',
    datasetId: 'streaming',
    moduleId: 'mod-6-ctes-window',
    order: 21,
    title: 'Usuarios con mayor gasto en suscripciones (CTE)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Usa una CTE (WITH) para sumar el monto_pagado de suscripciones no canceladas (estado != 'cancelada') por usuario_id. Únela con usuarios y muestra quienes pagaron más de 25: nombre, num_pagos y total_pagado (ROUND a 2 decimales). Ordena por total_pagado DESC y nombre ASC.",
    expectedNote: 'Columnas exactas: nombre, num_pagos, total_pagado · Requiere WITH',
    relevantTables: ['suscripciones', 'usuarios'],
    starterSql: '-- Define una CTE con WITH gasto_usuarios AS (...)\n',
    solutionSql: `WITH gasto_usuarios AS (
  SELECT
    usuario_id,
    COUNT(*) AS num_pagos,
    ROUND(SUM(monto_pagado), 2) AS total_pagado
  FROM suscripciones
  WHERE estado != 'cancelada'
  GROUP BY usuario_id
)
SELECT
  u.nombre,
  g.num_pagos,
  g.total_pagado
FROM gasto_usuarios g
INNER JOIN usuarios u ON g.usuario_id = u.id
WHERE g.total_pagado > 25
ORDER BY g.total_pagado DESC, u.nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bWITH\\b', label: 'una CTE con WITH' }],
    hints: ['Filtra WHERE g.total_pagado > 25 fuera de la CTE.'],
  },
  {
    id: 'streaming-ex-22',
    datasetId: 'streaming',
    moduleId: 'mod-6-ctes-window',
    order: 22,
    title: 'Ranking de artistas por género',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Usa ROW_NUMBER() OVER (PARTITION BY genero ORDER BY oyentes_mensuales DESC) para asignar el puesto de cada artista dentro de su género. Muestra: genero, nombre, oyentes_mensuales y puesto. Ordena por genero ASC y puesto ASC.',
    expectedNote: 'Columnas exactas: genero, nombre, oyentes_mensuales, puesto · Requiere ROW_NUMBER() OVER',
    relevantTables: ['artistas'],
    starterSql: '-- Usa ROW_NUMBER() OVER (...)\n',
    solutionSql: `SELECT
  genero,
  nombre,
  oyentes_mensuales,
  ROW_NUMBER() OVER (
    PARTITION BY genero
    ORDER BY oyentes_mensuales DESC
  ) AS puesto
FROM artistas
ORDER BY genero ASC, puesto ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bROW_NUMBER\\s*\\(', label: 'ROW_NUMBER()' },
      { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
    ],
    hints: ['PARTITION BY genero reinicia el puesto en cada género.'],
  },
  {
    id: 'streaming-ex-23',
    datasetId: 'streaming',
    moduleId: 'mod-6-ctes-window',
    order: 23,
    title: 'Canción más larga por artista',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Combina WITH y ROW_NUMBER() OVER (...) para devolver solo la canción más larga de cada artista que tenga canciones. Muestra: artista, cancion y duracion_seg. Ordena por artista ASC.',
    expectedNote: 'Columnas exactas: artista, cancion, duracion_seg · Requiere WITH y OVER',
    relevantTables: ['canciones', 'artistas'],
    starterSql: '-- Paso 1: rankea canciones por artista en una CTE\n-- Paso 2: filtra WHERE rn = 1\n',
    solutionSql: `WITH rk_canciones AS (
  SELECT
    a.nombre AS artista,
    c.titulo AS cancion,
    c.duracion_seg,
    ROW_NUMBER() OVER (
      PARTITION BY a.id
      ORDER BY c.duracion_seg DESC, c.id ASC
    ) AS rn
  FROM canciones c
  INNER JOIN artistas a ON c.artista_id = a.id
)
SELECT artista, cancion, duracion_seg
FROM rk_canciones
WHERE rn = 1
ORDER BY artista ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bWITH\\b', label: 'una CTE con WITH' },
      { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
    ],
    hints: ['Filtra WHERE rn = 1 fuera de la CTE.'],
  },
  {
    id: 'streaming-ex-24',
    datasetId: 'streaming',
    moduleId: 'mod-6-ctes-window',
    order: 24,
    title: 'Ingresos acumulados de suscripciones por mes',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para suscripciones no canceladas (estado != 'cancelada'), calcula ingresos_mes por mes (strftime('%Y-%m', fecha_inicio)) y el acumulado histórico con SUM() OVER (ORDER BY mes). Muestra: mes, ingresos_mes e ingresos_acumulados (ROUND a 2 decimales). Ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, ingresos_mes, ingresos_acumulados · Requiere OVER',
    relevantTables: ['suscripciones'],
    starterSql: '-- Agrupa por mes en CTE y usa SUM() OVER (ORDER BY mes)\n',
    solutionSql: `WITH ingresos_mensuales AS (
  SELECT
    strftime('%Y-%m', fecha_inicio) AS mes,
    ROUND(SUM(monto_pagado), 2) AS ingresos_mes
  FROM suscripciones
  WHERE estado != 'cancelada'
  GROUP BY strftime('%Y-%m', fecha_inicio)
)
SELECT
  mes,
  ingresos_mes,
  ROUND(SUM(ingresos_mes) OVER (ORDER BY mes ASC), 2) AS ingresos_acumulados
FROM ingresos_mensuales
ORDER BY mes ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' }],
    hints: ['Envuelve SUM(ingresos_mes) OVER (ORDER BY mes ASC) en ROUND(..., 2).'],
  },
  // Módulo 7 (DML)
  {
    id: 'streaming-ex-25',
    datasetId: 'streaming',
    moduleId: 'mod-7-dml',
    order: 25,
    title: 'Registrar un nuevo plan',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Inserta en planes:\n- id: 101\n- nombre: 'Lossless Pro'\n- precio_mensual: 24.99\n- calidad_audio: 'lossless'\n- max_dispositivos: 8\n- activo: 1",
    expectedNote: 'Sentencia INSERT INTO planes',
    relevantTables: ['planes'],
    starterSql: '-- Escribe tu INSERT INTO planes (...) VALUES (...)\n',
    solutionSql: `INSERT INTO planes (id, nombre, precio_mensual, calidad_audio, max_dispositivos, activo)
VALUES (101, 'Lossless Pro', 24.99, 'lossless', 8, 1);`,
    verifyQuery: 'SELECT id, nombre, precio_mensual, calidad_audio, max_dispositivos, activo FROM planes ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bINSERT\\s+INTO\\b', label: 'INSERT INTO' }],
    hints: ['Lista las 6 columnas en orden e inserta id = 101.'],
  },
  {
    id: 'streaming-ex-26',
    datasetId: 'streaming',
    moduleId: 'mod-7-dml',
    order: 26,
    title: 'Ajustar tarifa de planes lossless',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Aumenta un 15% el precio_mensual de los planes con calidad_audio = 'lossless', redondeando con ROUND(precio_mensual * 1.15, 2).",
    expectedNote: "Sentencia UPDATE planes · Solo calidad_audio = 'lossless'",
    relevantTables: ['planes'],
    starterSql: "-- Actualiza precio_mensual para calidad_audio = 'lossless'\n",
    solutionSql: `UPDATE planes
SET precio_mensual = ROUND(precio_mensual * 1.15, 2)
WHERE calidad_audio = 'lossless';`,
    verifyQuery: 'SELECT id, nombre, calidad_audio, precio_mensual FROM planes ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ["No olvides WHERE calidad_audio = 'lossless'."],
  },
  {
    id: 'streaming-ex-27',
    datasetId: 'streaming',
    moduleId: 'mod-7-dml',
    order: 27,
    title: 'Desactivar planes gratuitos',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: 'Marca como inactivos (activo = 0) los planes cuyo precio_mensual sea igual a 0.',
    expectedNote: 'Sentencia UPDATE planes · Filtro: precio_mensual = 0',
    relevantTables: ['planes'],
    starterSql: '-- Desactiva los planes con precio_mensual = 0\n',
    solutionSql: `UPDATE planes
SET activo = 0
WHERE precio_mensual = 0;`,
    verifyQuery: 'SELECT id, nombre, precio_mensual, activo FROM planes ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ['UPDATE planes SET activo = 0 WHERE precio_mensual = 0;'],
  },
  {
    id: 'streaming-ex-28',
    datasetId: 'streaming',
    moduleId: 'mod-7-dml',
    order: 28,
    title: 'Eliminar suscripciones canceladas',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Elimina de suscripciones todas las filas cuyo estado sea 'cancelada'.",
    expectedNote: "Sentencia DELETE FROM suscripciones · Filtro: estado = 'cancelada'",
    relevantTables: ['suscripciones'],
    starterSql: "-- Elimina solo las filas con estado = 'cancelada'\n",
    solutionSql: `DELETE FROM suscripciones
WHERE estado = 'cancelada';`,
    verifyQuery: 'SELECT id, usuario_id, estado FROM suscripciones ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bDELETE\\s+FROM\\b', label: 'DELETE FROM' }],
    hints: ["DELETE FROM suscripciones WHERE estado = 'cancelada';"],
  },
  // Módulo 8 (Entrevistas)
  {
    id: 'streaming-ex-29',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 29,
    title: 'Top 2 artistas por género musical',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Usa WITH y DENSE_RANK() OVER (PARTITION BY genero ORDER BY oyentes_mensuales DESC) para obtener el Top 2 de artistas por género (ranking <= 2). Muestra: genero, nombre, oyentes_mensuales y ranking. Ordena por genero ASC, ranking ASC y nombre ASC.',
    expectedNote: 'Columnas exactas: genero, nombre, oyentes_mensuales, ranking · Requiere WITH y DENSE_RANK()',
    relevantTables: ['artistas'],
    starterSql: '-- Usa CTE + DENSE_RANK() OVER (...)\n',
    solutionSql: `WITH ranking_artistas AS (
  SELECT
    genero,
    nombre,
    oyentes_mensuales,
    DENSE_RANK() OVER (
      PARTITION BY genero
      ORDER BY oyentes_mensuales DESC
    ) AS ranking
  FROM artistas
)
SELECT genero, nombre, oyentes_mensuales, ranking
FROM ranking_artistas
WHERE ranking <= 2
ORDER BY genero ASC, ranking ASC, nombre ASC;`,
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
    id: 'streaming-ex-30',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 30,
    title: 'Crecimiento mensual de suscripciones (MoM %)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para suscripciones no canceladas (estado != 'cancelada'), calcula ingresos_mes por mes (strftime('%Y-%m', fecha_inicio)), ingresos_anterior con LAG() y variacion_pct con ROUND((ingresos_mes - ingresos_anterior) * 100.0 / ingresos_anterior, 2). Ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, ingresos_mes, ingresos_anterior, variacion_pct · Requiere LAG()',
    relevantTables: ['suscripciones'],
    starterSql: '-- Agrupa por mes, aplica LAG() y calcula variacion_pct\n',
    solutionSql: `WITH mensual AS (
  SELECT
    strftime('%Y-%m', fecha_inicio) AS mes,
    ROUND(SUM(monto_pagado), 2) AS ingresos_mes
  FROM suscripciones
  WHERE estado != 'cancelada'
  GROUP BY strftime('%Y-%m', fecha_inicio)
),
con_prev AS (
  SELECT
    mes,
    ingresos_mes,
    LAG(ingresos_mes) OVER (ORDER BY mes ASC) AS ingresos_anterior
  FROM mensual
)
SELECT
  mes,
  ingresos_mes,
  ingresos_anterior,
  ROUND((ingresos_mes - ingresos_anterior) * 100.0 / ingresos_anterior, 2) AS variacion_pct
FROM con_prev
ORDER BY mes ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bLAG\\s*\\(', label: 'LAG()' },
      { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
    ],
    hints: ['Usa 100.0 para evitar división entera.'],
  },
  {
    id: 'streaming-ex-31',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 31,
    title: 'Cuota de escuchas por género (%)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Une reproducciones, canciones y artistas para calcular total_escuchas por genero y porcentaje_total (ROUND(total_escuchas * 100.0 / SUM(total_escuchas) OVER (), 2)). Muestra: genero, total_escuchas y porcentaje_total. Ordena por total_escuchas DESC y genero ASC.',
    expectedNote: 'Columnas exactas: genero, total_escuchas, porcentaje_total · Requiere OVER (...)',
    relevantTables: ['reproducciones', 'canciones', 'artistas'],
    starterSql: '-- Suma por género en CTE y divide entre SUM() OVER ()\n',
    solutionSql: `WITH por_genero AS (
  SELECT
    a.genero,
    COUNT(*) AS total_escuchas
  FROM reproducciones r
  INNER JOIN canciones c ON r.cancion_id = c.id
  INNER JOIN artistas a ON c.artista_id = a.id
  GROUP BY a.genero
)
SELECT
  genero,
  total_escuchas,
  ROUND(total_escuchas * 100.0 / SUM(total_escuchas) OVER (), 2) AS porcentaje_total
FROM por_genero
ORDER BY total_escuchas DESC, genero ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' }],
    hints: ['Usa SUM(total_escuchas) OVER () en el denominador.'],
  },
  {
    id: 'streaming-ex-32',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 32,
    title: 'Pivote de suscripciones por país y estado',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Usa LEFT JOIN de usuarios a suscripciones y agregación condicional (SUM(CASE WHEN ...)) para mostrar por pais: activas, otras (pausada o prueba) y canceladas. Ordena por pais ASC.',
    expectedNote: 'Columnas exactas: pais, activas, otras, canceladas · Requiere CASE y GROUP BY',
    relevantTables: ['usuarios', 'suscripciones'],
    starterSql: '-- LEFT JOIN usuarios con suscripciones + SUM(CASE WHEN ...)\n',
    solutionSql: `SELECT
  u.pais,
  SUM(CASE WHEN s.estado = 'activa' THEN 1 ELSE 0 END) AS activas,
  SUM(CASE WHEN s.estado IN ('pausada', 'prueba') THEN 1 ELSE 0 END) AS otras,
  SUM(CASE WHEN s.estado = 'cancelada' THEN 1 ELSE 0 END) AS canceladas
FROM usuarios u
LEFT JOIN suscripciones s ON u.id = s.usuario_id
GROUP BY u.pais
ORDER BY u.pais ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bCASE\\b', label: 'CASE WHEN' },
      { pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' },
    ],
    hints: ['Usa ELSE 0 dentro de cada CASE.'],
  },
  {
    id: 'streaming-ex-33',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 33,
    title: 'Días entre suscripciones consecutivas',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para suscripciones no canceladas (estado != 'cancelada'), une con usuarios y usa LAG(s.fecha_inicio) OVER (PARTITION BY s.usuario_id ORDER BY s.fecha_inicio ASC, s.id ASC) como fecha_anterior. Conserva filas con fecha_anterior IS NOT NULL y calcula dias_diferencia con CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER). Muestra: usuario, fecha_anterior, fecha_actual y dias_diferencia. Ordena por usuario ASC y fecha_actual ASC.",
    expectedNote: 'Columnas exactas: usuario, fecha_anterior, fecha_actual, dias_diferencia · Requiere LAG() y julianday()',
    relevantTables: ['suscripciones', 'usuarios'],
    starterSql: '-- Usa LAG() sobre fecha_inicio y luego julianday()\n',
    solutionSql: `WITH subs_prev AS (
  SELECT
    u.nombre AS usuario,
    LAG(s.fecha_inicio) OVER (
      PARTITION BY s.usuario_id
      ORDER BY s.fecha_inicio ASC, s.id ASC
    ) AS fecha_anterior,
    s.fecha_inicio AS fecha_actual
  FROM suscripciones s
  INNER JOIN usuarios u ON s.usuario_id = u.id
  WHERE s.estado != 'cancelada'
)
SELECT
  usuario,
  fecha_anterior,
  fecha_actual,
  CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER) AS dias_diferencia
FROM subs_prev
WHERE fecha_anterior IS NOT NULL
ORDER BY usuario ASC, fecha_actual ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bLAG\\s*\\(', label: 'LAG()' },
      { pattern: '\\bjulianday\\s*\\(', label: 'julianday()' },
    ],
    hints: ['Filtra WHERE fecha_anterior IS NOT NULL fuera de la CTE.'],
  },
  {
    id: 'streaming-ex-34',
    datasetId: 'streaming',
    moduleId: 'mod-8-entrevistas',
    order: 34,
    title: 'Canciones escuchadas juntas (Co-listening)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Haz un Self-Join sobre reproducciones (a.usuario_id = b.usuario_id AND a.cancion_id < b.cancion_id) y únelo con canciones dos veces. Muestra pares escuchados por al menos 2 usuarios distintos (HAVING COUNT(DISTINCT a.usuario_id) >= 2): cancion_a, cancion_b y usuarios_comunes. Ordena por usuarios_comunes DESC, cancion_a ASC y cancion_b ASC.',
    expectedNote: 'Columnas exactas: cancion_a, cancion_b, usuarios_comunes · Requiere JOIN y HAVING',
    relevantTables: ['reproducciones', 'canciones'],
    starterSql: '-- Self-Join en reproducciones por usuario_id y a.cancion_id < b.cancion_id\n',
    solutionSql: `SELECT
  ca.titulo AS cancion_a,
  cb.titulo AS cancion_b,
  COUNT(DISTINCT a.usuario_id) AS usuarios_comunes
FROM reproducciones a
INNER JOIN reproducciones b
  ON a.usuario_id = b.usuario_id
  AND a.cancion_id < b.cancion_id
INNER JOIN canciones ca ON a.cancion_id = ca.id
INNER JOIN canciones cb ON b.cancion_id = cb.id
GROUP BY a.cancion_id, b.cancion_id, ca.titulo, cb.titulo
HAVING COUNT(DISTINCT a.usuario_id) >= 2
ORDER BY usuarios_comunes DESC, cancion_a ASC, cancion_b ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bJOIN\\b', label: 'JOIN' },
      { pattern: '\\bHAVING\\b', label: 'HAVING' },
    ],
    hints: ['La condición a.cancion_id < b.cancion_id evita duplicados invertidos.'],
  },
];

export const STREAMING_DATASET: DatasetContent = {
  meta: STREAMING_META,
  theoryExamples: STREAMING_THEORY_EXAMPLES,
  exercises: STREAMING_EXERCISES,
};
