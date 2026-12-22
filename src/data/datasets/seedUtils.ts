export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sqlStr(value: string | null | undefined): string {
  if (value === null || value === undefined) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

export function formatIsoDate(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function pick<T>(arr: readonly T[], index: number): T {
  return arr[((index % arr.length) + arr.length) % arr.length];
}

export function round2(n: number): number {
  return Number(n.toFixed(2));
}

export function buildCodeMirrorSchema(
  schemaMeta: { name: string; columns: { name: string }[] }[]
): Record<string, string[]> {
  return Object.fromEntries(
    schemaMeta.map((table) => [
      table.name,
      table.columns.map((col) => col.name),
    ])
  );
}

export const PERSON_FIRST_NAMES = [
  'Lucía', 'Mateo', 'Sofía', 'Diego', 'Valentina', 'Andrés', 'Camila', 'Javier',
  'Isabella', 'Carlos', 'Elena', 'Martín', 'Laura', 'Roberto', 'Marta', 'Pablo',
  'Ana', 'Sergio', 'Paula', 'Hugo', 'Mariana', 'Nicolás', 'Daniela', 'Fernando',
  'Gabriela', 'Adrián', 'Valeria', 'Álvaro', 'Natalia', 'Miguel', 'Clara', 'Tomás',
  'Sara', 'David', 'Julia', 'Iván', 'Beatriz', 'Rafael', 'Irene', 'Emilio',
  'Carla', 'Óscar', 'Luciana', 'Manuel', 'Patricia', 'Jorge', 'Alicia', 'Héctor',
  'Mónica', 'Raúl',
] as const;

export const PERSON_LAST_NAMES = [
  'Fernández', 'Herrera', 'Morales', 'Navarro', 'Ruiz', 'Castillo', 'Ortega', 'Mendoza',
  'Torres', 'Vega', 'Paredes', 'Salazar', 'Gómez', 'Silva', 'Delgado', 'Ibáñez',
  'Ríos', 'Campos', 'Medina', 'León', 'Soto', 'Ramírez', 'Cordero', 'Castro',
  'Rojas', 'Flores', 'Aguilar', 'Peña', 'Vargas', 'Jiménez', 'Acosta', 'Peralta',
  'Cárdenas', 'Romero', 'Serrano', 'Molina', 'Suárez', 'Cabrera', 'Núñez', 'Escobar',
] as const;

export const SPANISH_COUNTRIES: { country: string; city: string; ext: string; dial: string }[] = [
  { country: 'España', city: 'Madrid', ext: 'es', dial: '+34' },
  { country: 'España', city: 'Barcelona', ext: 'es', dial: '+34' },
  { country: 'México', city: 'Ciudad de México', ext: 'mx', dial: '+52' },
  { country: 'Colombia', city: 'Bogotá', ext: 'co', dial: '+57' },
  { country: 'Argentina', city: 'Buenos Aires', ext: 'ar', dial: '+54' },
  { country: 'Perú', city: 'Lima', ext: 'pe', dial: '+51' },
  { country: 'Chile', city: 'Santiago', ext: 'cl', dial: '+56' },
];

export function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}
