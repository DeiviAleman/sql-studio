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

const HOSPITAL_SCHEMA: TableMeta[] = [
  {
    name: 'especialidades',
    description: 'Áreas médicas del hospital con piso y presupuesto anual.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'piso', type: 'INTEGER' },
      { name: 'presupuesto_anual', type: 'REAL' },
      { name: 'activa', type: 'INTEGER' },
    ],
  },
  {
    name: 'medicos',
    description: 'Personal médico con especialidad, salario y jefatura.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'especialidad_id', type: 'INTEGER', fk: 'especialidades.id' },
      { name: 'salario', type: 'REAL' },
      { name: 'anios_experiencia', type: 'INTEGER' },
      { name: 'jefe_id', type: 'INTEGER', fk: 'medicos.id', nullable: true },
    ],
  },
  {
    name: 'pacientes',
    description: 'Pacientes registrados con ciudad y tipo de sangre.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'nombre', type: 'TEXT' },
      { name: 'email', type: 'TEXT' },
      { name: 'telefono', type: 'TEXT', nullable: true },
      { name: 'ciudad', type: 'TEXT' },
      { name: 'fecha_registro', type: 'TEXT' },
      { name: 'tipo_sangre', type: 'TEXT' },
    ],
  },
  {
    name: 'citas',
    description: 'Agenda histórica de consultas médicas.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'paciente_id', type: 'INTEGER', fk: 'pacientes.id' },
      { name: 'medico_id', type: 'INTEGER', fk: 'medicos.id' },
      { name: 'fecha', type: 'TEXT' },
      { name: 'estado', type: 'TEXT' },
      { name: 'costo', type: 'REAL' },
    ],
  },
  {
    name: 'diagnosticos',
    description: 'Diagnósticos CIE-10 asociados a cada cita.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'cita_id', type: 'INTEGER', fk: 'citas.id' },
      { name: 'codigo_cie', type: 'TEXT' },
      { name: 'descripcion', type: 'TEXT', nullable: true },
      { name: 'gravedad', type: 'TEXT' },
      { name: 'requiere_seguimiento', type: 'INTEGER' },
    ],
  },
  {
    name: 'facturas',
    description: 'Facturación médica emitida por consultas.',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'cita_id', type: 'INTEGER', fk: 'citas.id' },
      { name: 'paciente_id', type: 'INTEGER', fk: 'pacientes.id' },
      { name: 'fecha_emision', type: 'TEXT' },
      { name: 'monto', type: 'REAL' },
      { name: 'estado_pago', type: 'TEXT' },
    ],
  },
];

const SPECIALTY_BASES = [
  'Cardiología', 'Pediatría', 'Neurología', 'Dermatología', 'Traumatología',
  'Oftalmología', 'Ginecología', 'Medicina Interna', 'Endocrinología', 'Urología',
  'Oncología', 'Psiquiatría', 'Neumología', 'Gastroenterología', 'Reumatología',
  'Otorrinolaringología', 'Nefrología', 'Hematología', 'Infectología', 'Urgencias',
];
const SPECIALTY_UNITS = ['General', 'Infantil', 'Avanzada', 'Clínica', 'Ambulatoria'];
const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'] as const;
const DIAG_CODES: { code: string; desc: string; sev: 'leve' | 'moderada' | 'alta' }[] = [
  { code: 'I10', desc: 'Hipertensión esencial', sev: 'moderada' },
  { code: 'E11', desc: 'Diabetes mellitus tipo 2', sev: 'moderada' },
  { code: 'J06', desc: 'Infección respiratoria aguda', sev: 'leve' },
  { code: 'M54', desc: 'Lumbalgia mecánica', sev: 'leve' },
  { code: 'K29', desc: 'Gastritis aguda', sev: 'leve' },
  { code: 'G43', desc: 'Migraña sin aura', sev: 'moderada' },
  { code: 'J45', desc: 'Asma bronquial', sev: 'alta' },
  { code: 'L20', desc: 'Dermatitis atópica', sev: 'leve' },
  { code: 'I20', desc: 'Angina de pecho', sev: 'alta' },
  { code: 'N39', desc: 'Infección urinaria', sev: 'moderada' },
];

function buildHospitalSeedSql(): string {
  const rng = createRng(202503);
  const lines: string[] = [
    'PRAGMA foreign_keys = ON;',
    `CREATE TABLE especialidades (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  piso INTEGER NOT NULL,
  presupuesto_anual REAL NOT NULL,
  activa INTEGER NOT NULL DEFAULT 1
);`,
    `CREATE TABLE medicos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  especialidad_id INTEGER NOT NULL,
  salario REAL NOT NULL,
  anios_experiencia INTEGER NOT NULL,
  jefe_id INTEGER,
  FOREIGN KEY (jefe_id) REFERENCES medicos(id),
  FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
);`,
    `CREATE TABLE pacientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefono TEXT,
  ciudad TEXT NOT NULL,
  fecha_registro TEXT NOT NULL,
  tipo_sangre TEXT NOT NULL
);`,
    `CREATE TABLE citas (
  id INTEGER PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER NOT NULL,
  fecha TEXT NOT NULL,
  estado TEXT NOT NULL,
  costo REAL NOT NULL,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES medicos(id)
);`,
    `CREATE TABLE diagnosticos (
  id INTEGER PRIMARY KEY,
  cita_id INTEGER NOT NULL,
  codigo_cie TEXT NOT NULL,
  descripcion TEXT,
  gravedad TEXT NOT NULL,
  requiere_seguimiento INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (cita_id) REFERENCES citas(id)
);`,
    `CREATE TABLE facturas (
  id INTEGER PRIMARY KEY,
  cita_id INTEGER NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_emision TEXT NOT NULL,
  monto REAL NOT NULL,
  estado_pago TEXT NOT NULL,
  FOREIGN KEY (cita_id) REFERENCES citas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id)
);`,
  ];

  // 1. Especialidades (100 rows)
  const specValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const base = SPECIALTY_BASES[(i - 1) % SPECIALTY_BASES.length];
    const unit = SPECIALTY_UNITS[Math.floor((i - 1) / 20)];
    const name = i <= 20 ? base : `${base} ${unit}`;
    const piso = ((i - 1) % 8) + 1;
    const budget = round2(180000 + (i % 15) * 42500 + piso * 5000);
    const activa = i % 16 === 0 ? 0 : 1;
    specValues.push(`(${i}, ${sqlStr(name)}, ${piso}, ${budget}, ${activa})`);
  }
  lines.push(`INSERT INTO especialidades (id, nombre, piso, presupuesto_anual, activa) VALUES\n${specValues.join(',\n')};`);

  // 2. Medicos (100 rows) — specialties 1..20 (5 each); strictly unique salary per specialty
  const docValues: string[] = [];
  const specCounter: Record<number, number> = {};
  for (let i = 1; i <= 100; i++) {
    const specId = ((i - 1) % 20) + 1;
    const slot = specCounter[specId] ?? 0;
    specCounter[specId] = slot + 1;
    const first = PERSON_FIRST_NAMES[(i * 2 + 3) % PERSON_FIRST_NAMES.length];
    const last = PERSON_LAST_NAMES[(i * 3 + 7) % PERSON_LAST_NAMES.length];
    const prefix = i % 2 === 0 ? 'Dr.' : 'Dra.';
    const name = i === 1 ? 'Dra. Elena Mendoza' : `${prefix} ${first} ${last}`;
    const salary = round2(118000 - slot * 8250 + specId * 950);
    const exp = 3 + ((i * 3 + (4 - slot) * 4) % 25);
    const jefeId = i === 1 ? 'NULL' : i <= 5 ? 1 : ((i - 2) % 5) + 1;
    docValues.push(`(${i}, ${sqlStr(name)}, ${specId}, ${salary}, ${exp}, ${jefeId})`);
  }
  lines.push(`INSERT INTO medicos (id, nombre, especialidad_id, salario, anios_experiencia, jefe_id) VALUES\n${docValues.join(',\n')};`);

  // 3. Pacientes (100 rows) — ids 91..100 without citas; ~12 telefono NULL
  const patValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const first = PERSON_FIRST_NAMES[(i + 5) % PERSON_FIRST_NAMES.length];
    const last = PERSON_LAST_NAMES[(i * 4 + 1) % PERSON_LAST_NAMES.length];
    const name = `${first} ${last}`;
    const cInfo = SPANISH_COUNTRIES[(i + 3) % SPANISH_COUNTRIES.length];
    const email = `${stripAccents(first)}.${stripAccents(last)}${i}@salud.${cInfo.ext}`;
    const telefono =
      i % 9 === 0 || i === 4
        ? 'NULL'
        : sqlStr(`${cInfo.dial} 6${String(20 + (i % 75)).padStart(2, '0')} ${String(150 + (i * 8) % 800)} ${String(110 + (i * 6) % 850)}`);
    const regYear = i <= 65 ? 2024 : 2025;
    const regMonth = ((i * 2) % (regYear === 2024 ? 12 : 4)) + 1;
    const regDay = ((i * 5) % 27) + 1;
    const blood = pick(BLOOD_TYPES, i);
    patValues.push(
      `(${i}, ${sqlStr(name)}, ${sqlStr(email)}, ${telefono}, ${sqlStr(cInfo.city)}, ${sqlStr(formatIsoDate(regYear, regMonth, regDay))}, ${sqlStr(blood)})`
    );
  }
  lines.push(`INSERT INTO pacientes (id, nombre, email, telefono, ciudad, fecha_registro, tipo_sangre) VALUES\n${patValues.join(',\n')};`);

  // 4. Citas (100 rows) — patients 1..90 only (91..100 zero citas); doctors 1..94 only (95..100 zero citas)
  const citaCosts = new Map<number, number>();
  const citaPatients = new Map<number, number>();
  const citaDates = new Map<number, string>();
  const citaValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const patientId = i <= 60 ? ((i - 1) % 30) + 1 : 31 + ((i - 61) % 60);
    const doctorId = ((i * 3) % 94) + 1;
    const month = ((i - 1) % 6) + 1;
    const day = ((i * 4) % 27) + 1;
    const date = formatIsoDate(2025, month, day);
    const estado =
      i > 82 ? 'cancelada' : i % 10 === 0 ? 'programada' : i % 13 === 0 ? 'no_asistio' : 'completada';
    const cost = round2(55 + (doctorId % 12) * 18.5 + Math.floor(rng() * 10) * 5);
    citaCosts.set(i, cost);
    citaPatients.set(i, patientId);
    citaDates.set(i, date);
    citaValues.push(`(${i}, ${patientId}, ${doctorId}, ${sqlStr(date)}, ${sqlStr(estado)}, ${cost})`);
  }
  lines.push(`INSERT INTO citas (id, paciente_id, medico_id, fecha, estado, costo) VALUES\n${citaValues.join(',\n')};`);

  // 5. Diagnosticos (100 rows) — force co-occurring diagnoses in citas 1..10 (I10 + E11) and 11..15 (J06 + J45)
  const diagValues: string[] = [];
  let diagId = 1;
  for (let c = 1; c <= 6; c++) {
    diagValues.push(`(${diagId++}, ${c}, 'I10', 'Hipertensión esencial', 'moderada', 1)`);
    diagValues.push(`(${diagId++}, ${c}, 'E11', 'Diabetes mellitus tipo 2', 'moderada', 1)`);
  }
  for (let c = 7; c <= 10; c++) {
    diagValues.push(`(${diagId++}, ${c}, 'J06', 'Infección respiratoria aguda', 'leve', 0)`);
    diagValues.push(`(${diagId++}, ${c}, 'J45', 'Asma bronquial', 'alta', 1)`);
  }
  // Remaining 80 diagnostics across citas 11..90 (total 100 rows)
  for (let i = 11; i <= 90; i++) {
    const d = DIAG_CODES[i % DIAG_CODES.length];
    const desc = i % 8 === 0 ? 'NULL' : sqlStr(d.desc);
    const follow = d.sev === 'alta' || (d.sev === 'moderada' && i % 2 === 0) ? 1 : 0;
    diagValues.push(`(${diagId++}, ${i}, ${sqlStr(d.code)}, ${desc}, ${sqlStr(d.sev)}, ${follow})`);
  }
  lines.push(`INSERT INTO diagnosticos (id, cita_id, codigo_cie, descripcion, gravedad, requiere_seguimiento) VALUES\n${diagValues.join(',\n')};`);

  // 6. Facturas (100 rows) — 1 per cita matching costo and paciente
  const invValues: string[] = [];
  for (let i = 1; i <= 100; i++) {
    const estadoPago = i > 82 ? 'anulada' : i % 6 === 0 ? 'pendiente' : 'pagada';
    invValues.push(
      `(${i}, ${i}, ${citaPatients.get(i)!}, ${sqlStr(citaDates.get(i)!)}, ${citaCosts.get(i)!}, ${sqlStr(estadoPago)})`
    );
  }
  lines.push(`INSERT INTO facturas (id, cita_id, paciente_id, fecha_emision, monto, estado_pago) VALUES\n${invValues.join(',\n')};`);

  return lines.join('\n\n');
}

export const HOSPITAL_META: DatasetMeta = {
  id: 'hospital',
  name: 'Hospital / Clínica',
  shortName: 'Hospital',
  description:
    'Sistema clínico con especialidades, médicos con jefaturas, pacientes, citas, diagnósticos CIE-10 y facturas (6 tablas × 100 filas).',
  badge: '600 filas',
  defaultTable: 'citas',
  schemaMeta: HOSPITAL_SCHEMA,
  codeMirrorSchema: buildCodeMirrorSchema(HOSPITAL_SCHEMA),
  allowedTableNames: new Set(HOSPITAL_SCHEMA.map((t) => t.name)),
  relationships: [
    { from: 'medicos', to: 'especialidades', label: 'especialidad_id → id' },
    { from: 'medicos', to: 'medicos', label: 'jefe_id → id (Self)' },
    { from: 'citas', to: 'pacientes', label: 'paciente_id → id' },
    { from: 'citas', to: 'medicos', label: 'medico_id → id' },
    { from: 'diagnosticos', to: 'citas', label: 'cita_id → id' },
    { from: 'facturas', to: 'citas', label: 'cita_id → id' },
  ],
  buildSeedSql: buildHospitalSeedSql,
};

const HOSPITAL_THEORY_EXAMPLES: Record<string, TheoryExample[][]> = {
  'mod-1-select': [
    [
      {
        label: 'Ver pacientes y ciudad',
        description: 'Proyecta columnas específicas de pacientes.',
        sql: 'SELECT nombre, ciudad, tipo_sangre\nFROM pacientes\nLIMIT 10;',
      },
      {
        label: 'Usar alias en médicos',
        description: 'Renombra columnas para un informe claro.',
        sql: 'SELECT nombre AS doctor, salario AS salario_anual\nFROM medicos\nLIMIT 5;',
      },
    ],
    [
      {
        label: 'Tipos de sangre distintos',
        description: 'Lista cada grupo sanguíneo una sola vez.',
        sql: 'SELECT DISTINCT tipo_sangre\nFROM pacientes\nORDER BY tipo_sangre ASC;',
      },
      {
        label: 'Top 5 médicos con mayor salario',
        description: 'Ordena descendente y limita a 5 filas.',
        sql: 'SELECT nombre, salario, anios_experiencia\nFROM medicos\nORDER BY salario DESC\nLIMIT 5;',
      },
    ],
  ],
  'mod-2-where': [
    [
      {
        label: 'Citas completadas con costo > 150',
        description: 'Combina condiciones con AND.',
        sql: "SELECT id, fecha, estado, costo\nFROM citas\nWHERE estado = 'completada' AND costo > 150\nORDER BY costo DESC\nLIMIT 10;",
      },
      {
        label: 'Pacientes con tipo O+ u O-',
        description: 'Usa IN para varios valores.',
        sql: "SELECT nombre, ciudad, tipo_sangre\nFROM pacientes\nWHERE tipo_sangre IN ('O+', 'O-')\nLIMIT 10;",
      },
    ],
    [
      {
        label: 'Especialidades que contienen "logía"',
        description: 'Filtra con LIKE y comodín %.',
        sql: "SELECT nombre, piso\nFROM especialidades\nWHERE nombre LIKE '%logía%'\nLIMIT 10;",
      },
      {
        label: 'Diagnósticos sin descripción',
        description: 'Encuentra NULL con IS NULL.',
        sql: 'SELECT id, cita_id, codigo_cie, gravedad\nFROM diagnosticos\nWHERE descripcion IS NULL\nLIMIT 10;',
      },
    ],
  ],
  'mod-3-group-by': [
    [
      {
        label: 'Resumen de facturas pagadas',
        description: 'Agregación global sin GROUP BY.',
        sql: "SELECT\n  COUNT(*) AS facturas_pagadas,\n  ROUND(SUM(monto), 2) AS total_cobrado,\n  ROUND(AVG(monto), 2) AS factura_media\nFROM facturas\nWHERE estado_pago = 'pagada';",
      },
      {
        label: 'Médicos por especialidad',
        description: 'Agrupa salarios por especialidad_id.',
        sql: 'SELECT especialidad_id, COUNT(*) AS medicos, ROUND(AVG(salario), 2) AS salario_medio\nFROM medicos\nGROUP BY especialidad_id\nORDER BY salario_medio DESC\nLIMIT 10;',
      },
    ],
    [
      {
        label: 'Códigos CIE con más de 8 diagnósticos',
        description: 'Filtra grupos con HAVING.',
        sql: 'SELECT codigo_cie, COUNT(*) AS casos\nFROM diagnosticos\nGROUP BY codigo_cie\nHAVING COUNT(*) > 8\nORDER BY casos DESC;',
      },
    ],
  ],
  'mod-4-joins': [
    [
      {
        label: 'Médicos con su especialidad',
        description: 'INNER JOIN entre medicos y especialidades.',
        sql: 'SELECT m.nombre AS medico, e.nombre AS especialidad, m.salario\nFROM medicos m\nINNER JOIN especialidades e ON m.especialidad_id = e.id\nORDER BY m.salario DESC\nLIMIT 10;',
      },
    ],
    [
      {
        label: 'Pacientes sin citas agendadas',
        description: 'Patrón LEFT JOIN + IS NULL.',
        sql: 'SELECT p.id, p.nombre, p.ciudad\nFROM pacientes p\nLEFT JOIN citas c ON p.id = c.paciente_id\nWHERE c.id IS NULL\nORDER BY p.id ASC;',
      },
    ],
  ],
  'mod-5-subqueries-case': [
    [
      {
        label: 'Médicos sobre el salario promedio',
        description: 'Subconsulta escalar en WHERE.',
        sql: 'SELECT nombre, salario\nFROM medicos\nWHERE salario > (SELECT AVG(salario) FROM medicos)\nORDER BY salario DESC\nLIMIT 10;',
      },
      {
        label: 'Especialidades con citas de costo > 200',
        description: 'Subconsulta con IN.',
        sql: 'SELECT nombre\nFROM especialidades\nWHERE id IN (\n  SELECT m.especialidad_id\n  FROM medicos m\n  INNER JOIN citas c ON m.id = c.medico_id\n  WHERE c.costo > 200\n)\nORDER BY nombre ASC;',
      },
    ],
    [
      {
        label: 'Clasificar médicos por experiencia',
        description: 'Etiquetas condicionales con CASE WHEN.',
        sql: "SELECT nombre, anios_experiencia,\n  CASE\n    WHEN anios_experiencia < 7 THEN 'Junior'\n    WHEN anios_experiencia <= 15 THEN 'Semi-senior'\n    ELSE 'Senior'\n  END AS nivel\nFROM medicos\nLIMIT 10;",
      },
    ],
  ],
  'mod-6-ctes-window': [
    [
      {
        label: 'Especialidades con salario medio > 110 000',
        description: 'Resumen en CTE y filtro externo.',
        sql: 'WITH salario_esp AS (\n  SELECT e.nombre AS especialidad, ROUND(AVG(m.salario), 2) AS media\n  FROM medicos m\n  INNER JOIN especialidades e ON m.especialidad_id = e.id\n  GROUP BY e.id, e.nombre\n)\nSELECT especialidad, media\nFROM salario_esp\nWHERE media > 110000\nORDER BY media DESC;',
      },
    ],
    [
      {
        label: 'Diferencia frente al salario máximo',
        description: 'MAX() OVER () sin colapsar filas.',
        sql: 'SELECT nombre, salario,\n  MAX(salario) OVER () - salario AS brecha\nFROM medicos\nORDER BY salario DESC\nLIMIT 10;',
      },
    ],
  ],
  'mod-7-dml': [
    [
      {
        label: 'Registrar una nueva especialidad',
        description: 'Inserta id 101 y verifica al instante.',
        sql: "INSERT INTO especialidades (id, nombre, piso, presupuesto_anual, activa)\nVALUES (101, 'Genética Clínica', 4, 320000, 1);\n\nSELECT * FROM especialidades WHERE id >= 99 ORDER BY id;",
      },
    ],
    [
      {
        label: 'Marcar seguimiento en diagnósticos de gravedad alta',
        description: 'Actualiza con WHERE y revisa.',
        sql: "UPDATE diagnosticos\nSET requiere_seguimiento = 1\nWHERE gravedad = 'alta';\n\nSELECT id, codigo_cie, gravedad, requiere_seguimiento FROM diagnosticos WHERE gravedad = 'alta' LIMIT 10;",
      },
    ],
  ],
  'mod-8-entrevistas': [
    [
      {
        label: 'Top 2 médicos por especialidad',
        description: 'Patrón Top-N con CTE y DENSE_RANK().',
        sql: 'WITH rk_med AS (\n  SELECT e.nombre AS especialidad, m.nombre AS medico, m.salario,\n    DENSE_RANK() OVER (PARTITION BY m.especialidad_id ORDER BY m.salario DESC) AS rk\n  FROM medicos m\n  INNER JOIN especialidades e ON m.especialidad_id = e.id\n)\nSELECT especialidad, medico, salario, rk\nFROM rk_med\nWHERE rk <= 2\nORDER BY especialidad ASC, rk ASC\nLIMIT 12;',
      },
      {
        label: 'Comparar citas consecutivas por paciente',
        description: 'Usa LAG() particionado por paciente.',
        sql: "SELECT p.nombre AS paciente, c.fecha, c.costo,\n  LAG(c.costo) OVER (PARTITION BY c.paciente_id ORDER BY c.fecha ASC, c.id ASC) AS costo_anterior\nFROM citas c\nINNER JOIN pacientes p ON c.paciente_id = p.id\nWHERE c.estado != 'cancelada'\nORDER BY p.nombre ASC, c.fecha ASC\nLIMIT 12;",
      },
    ],
    [
      {
        label: 'Pivote de facturas por estado de pago',
        description: 'SUM(CASE WHEN ...) por mes.',
        sql: "SELECT strftime('%Y-%m', fecha_emision) AS mes,\n  SUM(CASE WHEN estado_pago = 'pagada' THEN 1 ELSE 0 END) AS pagadas,\n  SUM(CASE WHEN estado_pago = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,\n  SUM(CASE WHEN estado_pago = 'anulada' THEN 1 ELSE 0 END) AS anuladas\nFROM facturas\nGROUP BY mes\nORDER BY mes ASC;",
      },
      {
        label: 'Días desde registro hasta primera cita',
        description: 'Diferencia de fechas con julianday().',
        sql: "SELECT p.nombre, p.fecha_registro, MIN(c.fecha) AS primera_cita,\n  CAST(julianday(MIN(c.fecha)) - julianday(p.fecha_registro) AS INTEGER) AS dias\nFROM pacientes p\nINNER JOIN citas c ON p.id = c.paciente_id\nWHERE c.estado != 'cancelada'\nGROUP BY p.id, p.nombre, p.fecha_registro\nORDER BY dias ASC\nLIMIT 10;",
      },
    ],
  ],
};

const HOSPITAL_EXERCISES: Exercise[] = [
  // Módulo 1
  {
    id: 'hospital-ex-01',
    datasetId: 'hospital',
    moduleId: 'mod-1-select',
    order: 1,
    title: 'Alias de pacientes y sangre',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Muestra todos los pacientes con los alias exactos: paciente (nombre), ciudad y sangre (tipo_sangre). Ordena por paciente ASC e id ASC.',
    expectedNote: 'Columnas exactas: paciente, ciudad, sangre · Orden: paciente ASC, id ASC',
    relevantTables: ['pacientes'],
    starterSql: '-- Usa AS paciente y AS sangre\n',
    solutionSql: `SELECT nombre AS paciente, ciudad, tipo_sangre AS sangre
FROM pacientes
ORDER BY paciente ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Usa nombre AS paciente y tipo_sangre AS sangre.'],
  },
  {
    id: 'hospital-ex-02',
    datasetId: 'hospital',
    moduleId: 'mod-1-select',
    order: 2,
    title: 'Ciudades únicas de pacientes',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Lista sin duplicados las ciudades de la tabla pacientes. Columna exacta: ciudad. Ordena alfabéticamente.',
    expectedNote: 'Columna exacta: ciudad · Sin duplicados',
    relevantTables: ['pacientes'],
    starterSql: '-- Usa SELECT DISTINCT ciudad\n',
    solutionSql: `SELECT DISTINCT ciudad
FROM pacientes
ORDER BY ciudad ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['SELECT DISTINCT ciudad FROM pacientes ORDER BY ciudad ASC;'],
  },
  {
    id: 'hospital-ex-03',
    datasetId: 'hospital',
    moduleId: 'mod-1-select',
    order: 3,
    title: 'Top 5 especialidades con mayor presupuesto',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Muestra las 5 especialidades con mayor presupuesto_anual: nombre y presupuesto_anual. Ordena por presupuesto_anual DESC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, presupuesto_anual · Máximo 5 filas',
    relevantTables: ['especialidades'],
    starterSql: '-- Ordena por presupuesto_anual DESC y aplica LIMIT 5\n',
    solutionSql: `SELECT nombre, presupuesto_anual
FROM especialidades
ORDER BY presupuesto_anual DESC, nombre ASC
LIMIT 5;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['ORDER BY presupuesto_anual DESC, nombre ASC LIMIT 5.'],
  },
  {
    id: 'hospital-ex-04',
    datasetId: 'hospital',
    moduleId: 'mod-1-select',
    order: 4,
    title: 'Salario mensual estimado de médicos',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Calcula salario_mensual de cada médico como ROUND(salario / 12.0, 2). Muestra nombre, salario y salario_mensual. Ordena por salario_mensual DESC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, salario, salario_mensual',
    relevantTables: ['medicos'],
    starterSql: '-- Divide salario entre 12.0\n',
    solutionSql: `SELECT
  nombre,
  salario,
  ROUND(salario / 12.0, 2) AS salario_mensual
FROM medicos
ORDER BY salario_mensual DESC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['Usa ROUND(salario / 12.0, 2) AS salario_mensual.'],
  },
  // Módulo 2
  {
    id: 'hospital-ex-05',
    datasetId: 'hospital',
    moduleId: 'mod-2-where',
    order: 5,
    title: 'Citas con costo entre 100 y 200',
    difficulty: 'basico',
    kind: 'select',
    prompt: "Obtén las citas con estado = 'completada' y costo BETWEEN 100 AND 200. Muestra id, fecha y costo, ordenados por costo ASC e id ASC.",
    expectedNote: 'Columnas: id, fecha, costo · Orden: costo ASC, id ASC',
    relevantTables: ['citas'],
    starterSql: '-- Filtra estado = completada y costo BETWEEN 100 AND 200\n',
    solutionSql: `SELECT id, fecha, costo
FROM citas
WHERE estado = 'completada'
  AND costo BETWEEN 100 AND 200
ORDER BY costo ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ["WHERE estado = 'completada' AND costo BETWEEN 100 AND 200."],
  },
  {
    id: 'hospital-ex-06',
    datasetId: 'hospital',
    moduleId: 'mod-2-where',
    order: 6,
    title: 'Citas canceladas o no asistidas',
    difficulty: 'basico',
    kind: 'select',
    prompt: "Usa IN para listar citas con estado 'cancelada' o 'no_asistio'. Muestra id, fecha, estado y costo, ordenados por fecha DESC e id ASC.",
    expectedNote: 'Columnas: id, fecha, estado, costo · Requiere IN',
    relevantTables: ['citas'],
    starterSql: '-- Usa WHERE estado IN (...)\n',
    solutionSql: `SELECT id, fecha, estado, costo
FROM citas
WHERE estado IN ('cancelada', 'no_asistio')
ORDER BY fecha DESC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIN\\b', label: 'IN' }],
    hints: ["WHERE estado IN ('cancelada', 'no_asistio')."],
  },
  {
    id: 'hospital-ex-07',
    datasetId: 'hospital',
    moduleId: 'mod-2-where',
    order: 7,
    title: 'Búsqueda de especialidades clínicas',
    difficulty: 'basico',
    kind: 'select',
    prompt: "Encuentra especialidades cuyo nombre contenga 'Cardio' o 'Pediatría'. Muestra nombre y piso, ordenados por nombre ASC.",
    expectedNote: 'Columnas: nombre, piso · Requiere LIKE',
    relevantTables: ['especialidades'],
    starterSql: '-- Usa LIKE con %\n',
    solutionSql: `SELECT nombre, piso
FROM especialidades
WHERE nombre LIKE '%Cardio%' OR nombre LIKE '%Pediatría%'
ORDER BY nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLIKE\\b', label: 'LIKE' }],
    hints: ["Combina nombre LIKE '%Cardio%' OR nombre LIKE '%Pediatría%'."],
  },
  {
    id: 'hospital-ex-08',
    datasetId: 'hospital',
    moduleId: 'mod-2-where',
    order: 8,
    title: 'Pacientes sin teléfono de contacto',
    difficulty: 'basico',
    kind: 'select',
    prompt: 'Encuentra los pacientes cuyo telefono sea NULL. Muestra nombre, email y ciudad, ordenados por nombre ASC e id ASC.',
    expectedNote: 'Columnas: nombre, email, ciudad · Requiere IS NULL',
    relevantTables: ['pacientes'],
    starterSql: '-- Usa WHERE telefono IS NULL\n',
    solutionSql: `SELECT nombre, email, ciudad
FROM pacientes
WHERE telefono IS NULL
ORDER BY nombre ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bIS\\s+NULL\\b', label: 'IS NULL' }],
    hints: ['Usa IS NULL para comparar valores ausentes.'],
  },
  // Módulo 3
  {
    id: 'hospital-ex-09',
    datasetId: 'hospital',
    moduleId: 'mod-3-group-by',
    order: 9,
    title: 'Métricas globales de facturas pagadas',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Para facturas con estado_pago = 'pagada', calcula: total_facturas (COUNT), ingresos_totales (ROUND(SUM(monto), 2)) y monto_promedio (ROUND(AVG(monto), 2)).",
    expectedNote: 'Columnas exactas: total_facturas, ingresos_totales, monto_promedio',
    relevantTables: ['facturas'],
    starterSql: "-- Filtra WHERE estado_pago = 'pagada'\n",
    solutionSql: `SELECT
  COUNT(*) AS total_facturas,
  ROUND(SUM(monto), 2) AS ingresos_totales,
  ROUND(AVG(monto), 2) AS monto_promedio
FROM facturas
WHERE estado_pago = 'pagada';`,
    orderMatters: false,
    checkColumnNames: true,
    hints: ["Filtra WHERE estado_pago = 'pagada' y agrega."],
  },
  {
    id: 'hospital-ex-10',
    datasetId: 'hospital',
    moduleId: 'mod-3-group-by',
    order: 10,
    title: 'Salario promedio por especialidad',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Agrupa medicos por especialidad_id y muestra: especialidad_id, num_medicos y salario_promedio (ROUND(AVG(salario), 2)). Ordena por especialidad_id ASC.',
    expectedNote: 'Columnas exactas: especialidad_id, num_medicos, salario_promedio · Requiere GROUP BY',
    relevantTables: ['medicos'],
    starterSql: '-- Agrupa medicos por especialidad_id\n',
    solutionSql: `SELECT
  especialidad_id,
  COUNT(*) AS num_medicos,
  ROUND(AVG(salario), 2) AS salario_promedio
FROM medicos
GROUP BY especialidad_id
ORDER BY especialidad_id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' }],
    hints: ['Usa GROUP BY especialidad_id.'],
  },
  {
    id: 'hospital-ex-11',
    datasetId: 'hospital',
    moduleId: 'mod-3-group-by',
    order: 11,
    title: 'Pacientes frecuentes (HAVING)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Encuentra los paciente_id que tienen más de 1 cita. Muestra: paciente_id, total_citas y gasto_total (ROUND(SUM(costo), 2)). Ordena por total_citas DESC, gasto_total DESC y paciente_id ASC.',
    expectedNote: 'Columnas exactas: paciente_id, total_citas, gasto_total · Requiere HAVING',
    relevantTables: ['citas'],
    starterSql: '-- Agrupa por paciente_id y usa HAVING COUNT(*) > 1\n',
    solutionSql: `SELECT
  paciente_id,
  COUNT(*) AS total_citas,
  ROUND(SUM(costo), 2) AS gasto_total
FROM citas
GROUP BY paciente_id
HAVING COUNT(*) > 1
ORDER BY total_citas DESC, gasto_total DESC, paciente_id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bHAVING\\b', label: 'HAVING' }],
    hints: ['Usa HAVING COUNT(*) > 1.'],
  },
  {
    id: 'hospital-ex-12',
    datasetId: 'hospital',
    moduleId: 'mod-3-group-by',
    order: 12,
    title: 'Facturación por estado de pago',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Agrupa facturas por estado_pago mostrando: estado_pago, cantidad y monto_total (ROUND(SUM(monto), 2)). Ordena por monto_total DESC.',
    expectedNote: 'Columnas exactas: estado_pago, cantidad, monto_total',
    relevantTables: ['facturas'],
    starterSql: '-- Agrupa facturas por estado_pago\n',
    solutionSql: `SELECT
  estado_pago,
  COUNT(*) AS cantidad,
  ROUND(SUM(monto), 2) AS monto_total
FROM facturas
GROUP BY estado_pago
ORDER BY monto_total DESC;`,
    orderMatters: true,
    checkColumnNames: true,
    hints: ['GROUP BY estado_pago ORDER BY monto_total DESC.'],
  },
  // Módulo 4
  {
    id: 'hospital-ex-13',
    datasetId: 'hospital',
    moduleId: 'mod-4-joins',
    order: 13,
    title: 'Médicos con su especialidad',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Une medicos y especialidades para mostrar: medico (m.nombre), especialidad (e.nombre) y salario. Ordena por especialidad ASC, salario DESC y medico ASC.',
    expectedNote: 'Columnas exactas: medico, especialidad, salario · Requiere JOIN',
    relevantTables: ['medicos', 'especialidades'],
    starterSql: '-- INNER JOIN medicos con especialidades\n',
    solutionSql: `SELECT
  m.nombre AS medico,
  e.nombre AS especialidad,
  m.salario
FROM medicos m
INNER JOIN especialidades e ON m.especialidad_id = e.id
ORDER BY especialidad ASC, m.salario DESC, medico ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
    hints: ['Relaciona medicos.especialidad_id = especialidades.id.'],
  },
  {
    id: 'hospital-ex-14',
    datasetId: 'hospital',
    moduleId: 'mod-4-joins',
    order: 14,
    title: 'Pacientes sin ninguna cita',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa LEFT JOIN para listar pacientes que no tienen ninguna cita registrada. Muestra nombre, email y ciudad, ordenados por nombre ASC e id ASC.',
    expectedNote: 'Columnas exactas: nombre, email, ciudad · Requiere LEFT JOIN',
    relevantTables: ['pacientes', 'citas'],
    starterSql: '-- LEFT JOIN pacientes con citas y WHERE c.id IS NULL\n',
    solutionSql: `SELECT
  p.nombre,
  p.email,
  p.ciudad
FROM pacientes p
LEFT JOIN citas c ON p.id = c.paciente_id
WHERE c.id IS NULL
ORDER BY p.nombre ASC, p.id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Filtra WHERE c.id IS NULL después del LEFT JOIN.'],
  },
  {
    id: 'hospital-ex-15',
    datasetId: 'hospital',
    moduleId: 'mod-4-joins',
    order: 15,
    title: 'Detalle completo de diagnósticos graves',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Une diagnosticos, citas, pacientes y medicos para mostrar los diagnósticos con gravedad = 'alta': cita_id, paciente, medico y codigo_cie. Ordena por cita_id ASC y codigo_cie ASC.",
    expectedNote: 'Columnas exactas: cita_id, paciente, medico, codigo_cie',
    relevantTables: ['diagnosticos', 'citas', 'pacientes', 'medicos'],
    starterSql: '-- Encadena 3 INNER JOIN para unir las cuatro tablas\n',
    solutionSql: `SELECT
  c.id AS cita_id,
  p.nombre AS paciente,
  m.nombre AS medico,
  d.codigo_cie
FROM diagnosticos d
INNER JOIN citas c ON d.cita_id = c.id
INNER JOIN pacientes p ON c.paciente_id = p.id
INNER JOIN medicos m ON c.medico_id = m.id
WHERE d.gravedad = 'alta'
ORDER BY cita_id ASC, d.codigo_cie ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bJOIN\\b', label: 'JOIN' }],
    hints: ["Filtra WHERE d.gravedad = 'alta'."],
  },
  {
    id: 'hospital-ex-16',
    datasetId: 'hospital',
    moduleId: 'mod-4-joins',
    order: 16,
    title: 'Jerarquía médica (Self-Join)',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Haz LEFT JOIN de medicos consigo misma para mostrar cada médico y su jefe directo (NULL si no tiene). Columnas exactas: medico, anios_experiencia y jefe. Ordena por medico ASC y anios_experiencia DESC.',
    expectedNote: 'Columnas exactas: medico, anios_experiencia, jefe · Requiere LEFT JOIN',
    relevantTables: ['medicos'],
    starterSql: '-- Usa alias m y j sobre medicos\n',
    solutionSql: `SELECT
  m.nombre AS medico,
  m.anios_experiencia,
  j.nombre AS jefe
FROM medicos m
LEFT JOIN medicos j ON m.jefe_id = j.id
ORDER BY m.nombre ASC, m.anios_experiencia DESC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b', label: 'LEFT JOIN' }],
    hints: ['Relaciona m.jefe_id = j.id.'],
  },
  // Módulo 5
  {
    id: 'hospital-ex-17',
    datasetId: 'hospital',
    moduleId: 'mod-5-subqueries-case',
    order: 17,
    title: 'Médicos con salario superior al promedio',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa una subconsulta en WHERE para encontrar médicos cuyo salario sea mayor al salario promedio global. Muestra nombre y salario, ordenados por salario DESC y nombre ASC.',
    expectedNote: 'Columnas exactas: nombre, salario · Requiere subconsulta',
    relevantTables: ['medicos'],
    starterSql: '-- Compara contra (SELECT AVG(salario) FROM medicos)\n',
    solutionSql: `SELECT nombre, salario
FROM medicos
WHERE salario > (SELECT AVG(salario) FROM medicos)
ORDER BY salario DESC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\(\\s*SELECT\\b', label: 'una subconsulta SELECT' }],
    hints: ['WHERE salario > (SELECT AVG(salario) FROM medicos).'],
  },
  {
    id: 'hospital-ex-18',
    datasetId: 'hospital',
    moduleId: 'mod-5-subqueries-case',
    order: 18,
    title: 'Médicos sin citas registradas',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: 'Usa NOT IN o NOT EXISTS para listar los médicos que no aparecen en citas. Muestra id, nombre y especialidad_id, ordenados por id ASC.',
    expectedNote: 'Columnas exactas: id, nombre, especialidad_id · Requiere NOT IN o NOT EXISTS',
    relevantTables: ['medicos', 'citas'],
    starterSql: '-- Usa NOT IN o NOT EXISTS sobre citas\n',
    solutionSql: `SELECT id, nombre, especialidad_id
FROM medicos
WHERE id NOT IN (SELECT DISTINCT medico_id FROM citas)
ORDER BY id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\b(NOT\\s+IN|NOT\\s+EXISTS)\\b', label: 'NOT IN o NOT EXISTS' }],
    hints: ['WHERE id NOT IN (SELECT DISTINCT medico_id FROM citas).'],
  },
  {
    id: 'hospital-ex-19',
    datasetId: 'hospital',
    moduleId: 'mod-5-subqueries-case',
    order: 19,
    title: 'Clasificación de médicos por experiencia',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Clasifica los médicos con CASE WHEN:\n- anios_experiencia < 7 → 'Junior'\n- anios_experiencia <= 15 → 'Semi-senior'\n- Mayor a 15 → 'Senior'\nMuestra nombre, anios_experiencia y nivel. Ordena por anios_experiencia ASC y nombre ASC.",
    expectedNote: 'Columnas exactas: nombre, anios_experiencia, nivel · Requiere CASE',
    relevantTables: ['medicos'],
    starterSql: '-- Crea la columna nivel con CASE WHEN\n',
    solutionSql: `SELECT
  nombre,
  anios_experiencia,
  CASE
    WHEN anios_experiencia < 7 THEN 'Junior'
    WHEN anios_experiencia <= 15 THEN 'Semi-senior'
    ELSE 'Senior'
  END AS nivel
FROM medicos
ORDER BY anios_experiencia ASC, nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bCASE\\b', label: 'CASE WHEN' }],
    hints: ["Etiquetas exactas: 'Junior', 'Semi-senior', 'Senior'."],
  },
  {
    id: 'hospital-ex-20',
    datasetId: 'hospital',
    moduleId: 'mod-5-subqueries-case',
    order: 20,
    title: 'COALESCE y año de registro de pacientes',
    difficulty: 'intermedio',
    kind: 'select',
    prompt: "Muestra todos los pacientes con: nombre, telefono (usando COALESCE para mostrar 'Sin teléfono' si es NULL) y anio_registro (con strftime('%Y', fecha_registro)). Ordena por anio_registro ASC, nombre ASC e id ASC.",
    expectedNote: 'Columnas exactas: nombre, telefono, anio_registro · Requiere COALESCE y strftime',
    relevantTables: ['pacientes'],
    starterSql: "-- Usa COALESCE y strftime('%Y', fecha_registro)\n",
    solutionSql: `SELECT
  nombre,
  COALESCE(telefono, 'Sin teléfono') AS telefono,
  strftime('%Y', fecha_registro) AS anio_registro
FROM pacientes
ORDER BY anio_registro ASC, nombre ASC, id ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bCOALESCE\\b', label: 'COALESCE' },
      { pattern: '\\bstrftime\\b', label: 'strftime' },
    ],
    hints: ["COALESCE(telefono, 'Sin teléfono') AS telefono."],
  },
  // Módulo 6
  {
    id: 'hospital-ex-21',
    datasetId: 'hospital',
    moduleId: 'mod-6-ctes-window',
    order: 21,
    title: 'Pacientes con mayor gasto en citas (CTE)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Usa WITH para calcular por paciente_id el total de citas no canceladas (estado != 'cancelada') y su gasto_total (ROUND(SUM(costo), 2)). Únelo con pacientes y muestra quienes gastaron más de 300: nombre, num_citas y gasto_total. Ordena por gasto_total DESC y nombre ASC.",
    expectedNote: 'Columnas exactas: nombre, num_citas, gasto_total · Requiere WITH',
    relevantTables: ['citas', 'pacientes'],
    starterSql: '-- Define una CTE con WITH gasto_pac AS (...)\n',
    solutionSql: `WITH gasto_pac AS (
  SELECT
    paciente_id,
    COUNT(*) AS num_citas,
    ROUND(SUM(costo), 2) AS gasto_total
  FROM citas
  WHERE estado != 'cancelada'
  GROUP BY paciente_id
)
SELECT
  p.nombre,
  g.num_citas,
  g.gasto_total
FROM gasto_pac g
INNER JOIN pacientes p ON g.paciente_id = p.id
WHERE g.gasto_total > 300
ORDER BY g.gasto_total DESC, p.nombre ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bWITH\\b', label: 'una CTE con WITH' }],
    hints: ["Filtra estado != 'cancelada' dentro de la CTE y g.gasto_total > 300 afuera."],
  },
  {
    id: 'hospital-ex-22',
    datasetId: 'hospital',
    moduleId: 'mod-6-ctes-window',
    order: 22,
    title: 'Ranking salarial por especialidad',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Usa ROW_NUMBER() OVER (PARTITION BY especialidad_id ORDER BY salario DESC) para numerar a los médicos en cada especialidad. Muestra: especialidad_id, nombre, salario y puesto. Ordena por especialidad_id ASC y puesto ASC.',
    expectedNote: 'Columnas exactas: especialidad_id, nombre, salario, puesto · Requiere ROW_NUMBER() OVER',
    relevantTables: ['medicos'],
    starterSql: '-- Usa ROW_NUMBER() OVER (...)\n',
    solutionSql: `SELECT
  especialidad_id,
  nombre,
  salario,
  ROW_NUMBER() OVER (
    PARTITION BY especialidad_id
    ORDER BY salario DESC
  ) AS puesto
FROM medicos
ORDER BY especialidad_id ASC, puesto ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bROW_NUMBER\\s*\\(', label: 'ROW_NUMBER()' },
      { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
    ],
    hints: ['PARTITION BY especialidad_id reinicia el ranking por área.'],
  },
  {
    id: 'hospital-ex-23',
    datasetId: 'hospital',
    moduleId: 'mod-6-ctes-window',
    order: 23,
    title: 'Médico mejor pagado de cada especialidad',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Combina WITH y ROW_NUMBER() OVER (...) para obtener solo al médico mejor pagado de cada especialidad que tenga médicos. Muestra: especialidad, medico y salario. Ordena por especialidad ASC.',
    expectedNote: 'Columnas exactas: especialidad, medico, salario · Requiere WITH y OVER',
    relevantTables: ['medicos', 'especialidades'],
    starterSql: '-- Paso 1: rankea médicos por especialidad en CTE\n-- Paso 2: filtra WHERE rn = 1\n',
    solutionSql: `WITH rk_med AS (
  SELECT
    e.nombre AS especialidad,
    m.nombre AS medico,
    m.salario,
    ROW_NUMBER() OVER (
      PARTITION BY e.id
      ORDER BY m.salario DESC, m.id ASC
    ) AS rn
  FROM medicos m
  INNER JOIN especialidades e ON m.especialidad_id = e.id
)
SELECT especialidad, medico, salario
FROM rk_med
WHERE rn = 1
ORDER BY especialidad ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bWITH\\b', label: 'una CTE con WITH' },
      { pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' },
    ],
    hints: ['Filtra WHERE rn = 1 fuera de la CTE.'],
  },
  {
    id: 'hospital-ex-24',
    datasetId: 'hospital',
    moduleId: 'mod-6-ctes-window',
    order: 24,
    title: 'Facturación acumulada mes a mes',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para facturas no anuladas (estado_pago != 'anulada'), calcula facturado_mes por mes (strftime('%Y-%m', fecha_emision)) y facturado_acumulado usando SUM() OVER (ORDER BY mes). Redondea ambos a 2 decimales y ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, facturado_mes, facturado_acumulado · Requiere OVER',
    relevantTables: ['facturas'],
    starterSql: '-- Agrupa por mes en CTE y usa SUM() OVER (ORDER BY mes)\n',
    solutionSql: `WITH fact_mes AS (
  SELECT
    strftime('%Y-%m', fecha_emision) AS mes,
    ROUND(SUM(monto), 2) AS facturado_mes
  FROM facturas
  WHERE estado_pago != 'anulada'
  GROUP BY strftime('%Y-%m', fecha_emision)
)
SELECT
  mes,
  facturado_mes,
  ROUND(SUM(facturado_mes) OVER (ORDER BY mes ASC), 2) AS facturado_acumulado
FROM fact_mes
ORDER BY mes ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' }],
    hints: ['Envuelve SUM(facturado_mes) OVER (ORDER BY mes ASC) en ROUND(..., 2).'],
  },
  // Módulo 7 (DML)
  {
    id: 'hospital-ex-25',
    datasetId: 'hospital',
    moduleId: 'mod-7-dml',
    order: 25,
    title: 'Registrar un nuevo paciente',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Inserta en pacientes:\n- id: 101\n- nombre: 'Gabriel Ríos'\n- email: 'gabriel.rios101@salud.es'\n- telefono: '+34 610 999 888'\n- ciudad: 'Madrid'\n- fecha_registro: '2025-06-25'\n- tipo_sangre: 'O+'",
    expectedNote: 'Sentencia INSERT INTO pacientes',
    relevantTables: ['pacientes'],
    starterSql: '-- Escribe tu INSERT INTO pacientes (...) VALUES (...)\n',
    solutionSql: `INSERT INTO pacientes (id, nombre, email, telefono, ciudad, fecha_registro, tipo_sangre)
VALUES (101, 'Gabriel Ríos', 'gabriel.rios101@salud.es', '+34 610 999 888', 'Madrid', '2025-06-25', 'O+');`,
    verifyQuery: 'SELECT id, nombre, email, telefono, ciudad, fecha_registro, tipo_sangre FROM pacientes ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bINSERT\\s+INTO\\b', label: 'INSERT INTO' }],
    hints: ['Lista las 7 columnas e inserta id = 101.'],
  },
  {
    id: 'hospital-ex-26',
    datasetId: 'hospital',
    moduleId: 'mod-7-dml',
    order: 26,
    title: 'Incremento presupuestal en piso 1',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: 'Aumenta un 10% el presupuesto_anual de las especialidades ubicadas en piso = 1, redondeando con ROUND(presupuesto_anual * 1.1, 2).',
    expectedNote: 'Sentencia UPDATE especialidades · Solo piso = 1',
    relevantTables: ['especialidades'],
    starterSql: '-- Actualiza presupuesto_anual donde piso = 1\n',
    solutionSql: `UPDATE especialidades
SET presupuesto_anual = ROUND(presupuesto_anual * 1.1, 2)
WHERE piso = 1;`,
    verifyQuery: 'SELECT id, nombre, piso, presupuesto_anual FROM especialidades ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ['No olvides WHERE piso = 1.'],
  },
  {
    id: 'hospital-ex-27',
    datasetId: 'hospital',
    moduleId: 'mod-7-dml',
    order: 27,
    title: 'Marcar seguimiento obligatorio en gravedad alta',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Actualiza requiere_seguimiento = 1 en diagnosticos para todas las filas con gravedad = 'alta'.",
    expectedNote: "Sentencia UPDATE diagnosticos · Filtro: gravedad = 'alta'",
    relevantTables: ['diagnosticos'],
    starterSql: "-- UPDATE diagnosticos SET requiere_seguimiento = 1 WHERE ...\n",
    solutionSql: `UPDATE diagnosticos
SET requiere_seguimiento = 1
WHERE gravedad = 'alta';`,
    verifyQuery: 'SELECT id, codigo_cie, gravedad, requiere_seguimiento FROM diagnosticos ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bUPDATE\\b', label: 'UPDATE' }],
    hints: ["WHERE gravedad = 'alta'."],
  },
  {
    id: 'hospital-ex-28',
    datasetId: 'hospital',
    moduleId: 'mod-7-dml',
    order: 28,
    title: 'Eliminar facturas anuladas',
    difficulty: 'avanzado',
    kind: 'dml',
    prompt: "Elimina de facturas todas las filas cuyo estado_pago sea 'anulada'.",
    expectedNote: "Sentencia DELETE FROM facturas · Filtro: estado_pago = 'anulada'",
    relevantTables: ['facturas'],
    starterSql: "-- DELETE FROM facturas WHERE estado_pago = 'anulada'\n",
    solutionSql: `DELETE FROM facturas
WHERE estado_pago = 'anulada';`,
    verifyQuery: 'SELECT id, cita_id, estado_pago FROM facturas ORDER BY id ASC;',
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bDELETE\\s+FROM\\b', label: 'DELETE FROM' }],
    hints: ["DELETE FROM facturas WHERE estado_pago = 'anulada';"],
  },
  // Módulo 8 (Entrevistas)
  {
    id: 'hospital-ex-29',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 29,
    title: 'Top 2 salarios médicos por especialidad',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Usa WITH y DENSE_RANK() OVER (PARTITION BY m.especialidad_id ORDER BY m.salario DESC) para obtener los 2 médicos mejor pagados por especialidad (ranking <= 2). Muestra: especialidad, medico, salario y ranking. Ordena por especialidad ASC, ranking ASC y medico ASC.',
    expectedNote: 'Columnas exactas: especialidad, medico, salario, ranking · Requiere WITH y DENSE_RANK()',
    relevantTables: ['medicos', 'especialidades'],
    starterSql: '-- CTE + DENSE_RANK() OVER (...)\n',
    solutionSql: `WITH rk_med AS (
  SELECT
    e.nombre AS especialidad,
    m.nombre AS medico,
    m.salario,
    DENSE_RANK() OVER (
      PARTITION BY m.especialidad_id
      ORDER BY m.salario DESC
    ) AS ranking
  FROM medicos m
  INNER JOIN especialidades e ON m.especialidad_id = e.id
)
SELECT especialidad, medico, salario, ranking
FROM rk_med
WHERE ranking <= 2
ORDER BY especialidad ASC, ranking ASC, medico ASC;`,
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
    id: 'hospital-ex-30',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 30,
    title: 'Crecimiento mensual de facturación (MoM %)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para facturas no anuladas (estado_pago != 'anulada'), calcula facturado_mes por mes (strftime('%Y-%m', fecha_emision)), mes_anterior con LAG() y variacion_pct con ROUND((facturado_mes - mes_anterior) * 100.0 / mes_anterior, 2). Ordena por mes ASC.",
    expectedNote: 'Columnas exactas: mes, facturado_mes, mes_anterior, variacion_pct · Requiere LAG()',
    relevantTables: ['facturas'],
    starterSql: '-- Agrupa por mes, aplica LAG() y calcula variacion_pct\n',
    solutionSql: `WITH mensual AS (
  SELECT
    strftime('%Y-%m', fecha_emision) AS mes,
    ROUND(SUM(monto), 2) AS facturado_mes
  FROM facturas
  WHERE estado_pago != 'anulada'
  GROUP BY strftime('%Y-%m', fecha_emision)
),
con_prev AS (
  SELECT
    mes,
    facturado_mes,
    LAG(facturado_mes) OVER (ORDER BY mes ASC) AS mes_anterior
  FROM mensual
)
SELECT
  mes,
  facturado_mes,
  mes_anterior,
  ROUND((facturado_mes - mes_anterior) * 100.0 / mes_anterior, 2) AS variacion_pct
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
    id: 'hospital-ex-31',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 31,
    title: 'Participación de ingresos por especialidad (%)',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para citas no canceladas (estado != 'cancelada'), une citas, medicos y especialidades para calcular ingresos (ROUND(SUM(c.costo), 2)) y porcentaje_total (ROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2)). Muestra: especialidad, ingresos y porcentaje_total. Ordena por ingresos DESC y especialidad ASC.",
    expectedNote: 'Columnas exactas: especialidad, ingresos, porcentaje_total · Requiere OVER (...)',
    relevantTables: ['citas', 'medicos', 'especialidades'],
    starterSql: '-- Suma por especialidad en CTE y divide entre SUM() OVER ()\n',
    solutionSql: `WITH por_esp AS (
  SELECT
    e.nombre AS especialidad,
    ROUND(SUM(c.costo), 2) AS ingresos
  FROM citas c
  INNER JOIN medicos m ON c.medico_id = m.id
  INNER JOIN especialidades e ON m.especialidad_id = e.id
  WHERE c.estado != 'cancelada'
  GROUP BY e.id, e.nombre
)
SELECT
  especialidad,
  ingresos,
  ROUND(ingresos * 100.0 / SUM(ingresos) OVER (), 2) AS porcentaje_total
FROM por_esp
ORDER BY ingresos DESC, especialidad ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [{ pattern: '\\bOVER\\s*\\(', label: 'OVER (...)' }],
    hints: ['Divide entre SUM(ingresos) OVER ().'],
  },
  {
    id: 'hospital-ex-32',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 32,
    title: 'Pivote de citas por ciudad y estado',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Usa LEFT JOIN de pacientes a citas y SUM(CASE WHEN ...) para mostrar por ciudad: completadas, pendientes (estado IN ('programada', 'no_asistio')) y canceladas. Ordena por ciudad ASC.",
    expectedNote: 'Columnas exactas: ciudad, completadas, pendientes, canceladas · Requiere CASE y GROUP BY',
    relevantTables: ['pacientes', 'citas'],
    starterSql: '-- LEFT JOIN pacientes con citas + SUM(CASE WHEN ...)\n',
    solutionSql: `SELECT
  p.ciudad,
  SUM(CASE WHEN c.estado = 'completada' THEN 1 ELSE 0 END) AS completadas,
  SUM(CASE WHEN c.estado IN ('programada', 'no_asistio') THEN 1 ELSE 0 END) AS pendientes,
  SUM(CASE WHEN c.estado = 'cancelada' THEN 1 ELSE 0 END) AS canceladas
FROM pacientes p
LEFT JOIN citas c ON p.id = c.paciente_id
GROUP BY p.ciudad
ORDER BY p.ciudad ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bCASE\\b', label: 'CASE WHEN' },
      { pattern: '\\bGROUP\\s+BY\\b', label: 'GROUP BY' },
    ],
    hints: ['Usa ELSE 0 dentro de cada CASE.'],
  },
  {
    id: 'hospital-ex-33',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 33,
    title: 'Días entre consultas consecutivas',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: "Para citas no canceladas (estado != 'cancelada'), une citas con pacientes y usa LAG(c.fecha) OVER (PARTITION BY c.paciente_id ORDER BY c.fecha ASC, c.id ASC) como fecha_anterior. Conserva filas con fecha_anterior IS NOT NULL y calcula dias_entre_citas con CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER). Muestra: paciente, fecha_anterior, fecha_actual y dias_entre_citas. Ordena por paciente ASC y fecha_actual ASC.",
    expectedNote: 'Columnas exactas: paciente, fecha_anterior, fecha_actual, dias_entre_citas · Requiere LAG() y julianday()',
    relevantTables: ['citas', 'pacientes'],
    starterSql: '-- Usa LAG() sobre c.fecha y luego julianday()\n',
    solutionSql: `WITH citas_prev AS (
  SELECT
    p.nombre AS paciente,
    LAG(c.fecha) OVER (
      PARTITION BY c.paciente_id
      ORDER BY c.fecha ASC, c.id ASC
    ) AS fecha_anterior,
    c.fecha AS fecha_actual
  FROM citas c
  INNER JOIN pacientes p ON c.paciente_id = p.id
  WHERE c.estado != 'cancelada'
)
SELECT
  paciente,
  fecha_anterior,
  fecha_actual,
  CAST(julianday(fecha_actual) - julianday(fecha_anterior) AS INTEGER) AS dias_entre_citas
FROM citas_prev
WHERE fecha_anterior IS NOT NULL
ORDER BY paciente ASC, fecha_actual ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bLAG\\s*\\(', label: 'LAG()' },
      { pattern: '\\bjulianday\\s*\\(', label: 'julianday()' },
    ],
    hints: ['Filtra WHERE fecha_anterior IS NOT NULL fuera de la CTE.'],
  },
  {
    id: 'hospital-ex-34',
    datasetId: 'hospital',
    moduleId: 'mod-8-entrevistas',
    order: 34,
    title: 'Diagnósticos frecuentes en una misma cita',
    difficulty: 'avanzado',
    kind: 'select',
    prompt: 'Haz un Self-Join sobre diagnosticos (a.cita_id = b.cita_id AND a.codigo_cie < b.codigo_cie) para encontrar pares únicos de códigos CIE diagnosticados juntos en al menos 2 citas distintas (HAVING COUNT(DISTINCT a.cita_id) >= 2). Muestra: codigo_a, codigo_b y citas_juntas. Ordena por citas_juntas DESC, codigo_a ASC y codigo_b ASC.',
    expectedNote: 'Columnas exactas: codigo_a, codigo_b, citas_juntas · Requiere JOIN y HAVING',
    relevantTables: ['diagnosticos'],
    starterSql: '-- Self-Join en diagnosticos con a.cita_id = b.cita_id AND a.codigo_cie < b.codigo_cie\n',
    solutionSql: `SELECT
  a.codigo_cie AS codigo_a,
  b.codigo_cie AS codigo_b,
  COUNT(DISTINCT a.cita_id) AS citas_juntas
FROM diagnosticos a
INNER JOIN diagnosticos b
  ON a.cita_id = b.cita_id
  AND a.codigo_cie < b.codigo_cie
GROUP BY a.codigo_cie, b.codigo_cie
HAVING COUNT(DISTINCT a.cita_id) >= 2
ORDER BY citas_juntas DESC, codigo_a ASC, codigo_b ASC;`,
    orderMatters: true,
    checkColumnNames: true,
    requiredPatterns: [
      { pattern: '\\bJOIN\\b', label: 'JOIN' },
      { pattern: '\\bHAVING\\b', label: 'HAVING' },
    ],
    hints: ['La condición a.codigo_cie < b.codigo_cie evita pares duplicados o consigo mismo.'],
  },
];

export const HOSPITAL_DATASET: DatasetContent = {
  meta: HOSPITAL_META,
  theoryExamples: HOSPITAL_THEORY_EXAMPLES,
  exercises: HOSPITAL_EXERCISES,
};
