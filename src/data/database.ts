import type { TableMeta } from '../types/curriculum';

export const DATABASE_SCHEMA_META: TableMeta[] = [
  {
    name: 'categorias',
    description: 'Categorías principales del catálogo de productos.',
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

export const CODEMIRROR_SCHEMA: Record<string, string[]> = Object.fromEntries(
  DATABASE_SCHEMA_META.map((table) => [
    table.name,
    table.columns.map((col) => col.name),
  ])
);

export const ALLOWED_TABLE_NAMES = new Set(
  DATABASE_SCHEMA_META.map((t) => t.name)
);

export const SEED_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE categorias (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT
);

CREATE TABLE productos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria_id INTEGER NOT NULL,
  precio REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  activo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefono TEXT,
  ciudad TEXT NOT NULL,
  pais TEXT NOT NULL,
  fecha_registro TEXT NOT NULL
);

CREATE TABLE empleados (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  cargo TEXT NOT NULL,
  departamento TEXT NOT NULL,
  salario REAL NOT NULL,
  fecha_ingreso TEXT NOT NULL,
  jefe_id INTEGER,
  FOREIGN KEY (jefe_id) REFERENCES empleados(id)
);

CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  fecha TEXT NOT NULL,
  estado TEXT NOT NULL,
  total REAL NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE detalle_pedidos (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario REAL NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE resenas (
  id INTEGER PRIMARY KEY,
  producto_id INTEGER NOT NULL,
  cliente_id INTEGER NOT NULL,
  calificacion INTEGER NOT NULL,
  comentario TEXT,
  fecha TEXT NOT NULL,
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- Categorías (5)
INSERT INTO categorias (id, nombre, descripcion) VALUES
  (1, 'Electrónica', 'Portátiles, monitores y equipos de computación'),
  (2, 'Accesorios', 'Teclados, ratones, cables y adaptadores'),
  (3, 'Hogar Inteligente', 'Iluminación, enchufes y sensores conectados'),
  (4, 'Audio', 'Auriculares, altavoces y micrófonos'),
  (5, 'Oficina', 'Sillas ergonómicas, escritorios y organización');

-- Productos (15) — 2 con stock = 0 (ids 6 y 15); 2 nunca vendidos (ids 14 y 15)
INSERT INTO productos (id, nombre, categoria_id, precio, stock, activo) VALUES
  (1, 'Portátil Pro 14"', 1, 1299.00, 12, 1),
  (2, 'Monitor 27" 4K', 1, 449.99, 18, 1),
  (3, 'Tablet Air 11"', 1, 599.00, 9, 1),
  (4, 'Teclado Mecánico RGB', 2, 119.99, 34, 1),
  (5, 'Ratón Inalámbrico Ergo', 2, 69.50, 45, 1),
  (6, 'Hub USB-C 8 en 1', 2, 54.00, 0, 1),
  (7, 'Bombilla Wi-Fi Pack x4', 3, 42.00, 60, 1),
  (8, 'Termostato Inteligente', 3, 189.00, 14, 1),
  (9, 'Enchufe Medidor Energía', 3, 24.99, 80, 1),
  (10, 'Auriculares ANC Studio', 4, 249.00, 22, 1),
  (11, 'Micrófono Condensador USB', 4, 129.00, 16, 1),
  (12, 'Altavoz Bluetooth Mini', 4, 59.99, 40, 1),
  (13, 'Silla Ergonómica Mesh', 5, 329.00, 11, 1),
  (14, 'Lámpara LED Escritorio', 5, 39.50, 25, 1),
  (15, 'Soporte Elevador Aluminio', 5, 19.99, 0, 0);

-- Clientes (12) — 3 con telefono NULL (ids 3, 7, 11); 2 sin pedidos (ids 11 y 12)
INSERT INTO clientes (id, nombre, email, telefono, ciudad, pais, fecha_registro) VALUES
  (1, 'Lucía Fernández', 'lucia.fernandez@correo.es', '+34 611 234 567', 'Madrid', 'España', '2024-03-12'),
  (2, 'Mateo Herrera', 'mateo.herrera@correo.mx', '+52 55 4321 8765', 'Ciudad de México', 'México', '2024-05-04'),
  (3, 'Sofía Morales', 'sofia.morales@correo.co', NULL, 'Bogotá', 'Colombia', '2024-06-18'),
  (4, 'Diego Navarro', 'diego.navarro@correo.es', '+34 622 987 654', 'Barcelona', 'España', '2024-07-22'),
  (5, 'Valentina Ruiz', 'valentina.ruiz@correo.ar', '+54 11 5555 1234', 'Buenos Aires', 'Argentina', '2024-08-30'),
  (6, 'Andrés Castillo', 'andres.castillo@correo.pe', '+51 987 654 321', 'Lima', 'Perú', '2024-09-14'),
  (7, 'Camila Ortega', 'camila.ortega@correo.es', NULL, 'Madrid', 'España', '2024-10-05'),
  (8, 'Javier Mendoza', 'javier.mendoza@correo.mx', '+52 55 9988 7766', 'Ciudad de México', 'México', '2024-11-11'),
  (9, 'Isabella Torres', 'isabella.torres@correo.co', '+57 310 445 6677', 'Bogotá', 'Colombia', '2025-01-03'),
  (10, 'Carlos Vega', 'carlos.vega@correo.es', '+34 633 112 233', 'Barcelona', 'España', '2025-01-20'),
  (11, 'Elena Paredes', 'elena.paredes@correo.ar', NULL, 'Buenos Aires', 'Argentina', '2025-02-14'),
  (12, 'Martín Salazar', 'martin.salazar@correo.pe', '+51 945 223 110', 'Lima', 'Perú', '2025-04-02');

-- Empleados (8) — jerarquía con jefe_id (CEO id 1 tiene NULL)
INSERT INTO empleados (id, nombre, cargo, departamento, salario, fecha_ingreso, jefe_id) VALUES
  (1, 'Laura Gómez', 'Directora General', 'Dirección', 92000.00, '2020-02-10', NULL),
  (2, 'Roberto Silva', 'Director de Tecnología', 'Tecnología', 78000.00, '2020-09-01', 1),
  (3, 'Marta Delgado', 'Directora de Ventas', 'Ventas', 72000.00, '2021-01-15', 1),
  (4, 'Pablo Ibáñez', 'Ingeniero Backend Senior', 'Tecnología', 64000.00, '2021-06-20', 2),
  (5, 'Ana Ríos', 'Ingeniera Frontend', 'Tecnología', 54000.00, '2022-03-08', 2),
  (6, 'Sergio Campos', 'Ejecutivo de Cuentas', 'Ventas', 46000.00, '2022-07-12', 3),
  (7, 'Paula Medina', 'Especialista Comercial', 'Ventas', 41000.00, '2023-02-01', 3),
  (8, 'Hugo León', 'Líder de Soporte', 'Soporte', 39000.00, '2023-05-15', 1);

-- Pedidos (16) — totales coinciden exactamente con SUM(cantidad * precio_unitario)
INSERT INTO pedidos (id, cliente_id, fecha, estado, total) VALUES
  (1, 1, '2025-01-10', 'entregado', 1418.99),
  (2, 2, '2025-01-18', 'entregado', 519.49),
  (3, 3, '2025-02-02', 'entregado', 249.00),
  (4, 4, '2025-02-14', 'entregado', 668.50),
  (5, 5, '2025-02-25', 'cancelado', 189.00),
  (6, 1, '2025-03-06', 'entregado', 378.98),
  (7, 6, '2025-03-15', 'entregado', 1299.00),
  (8, 7, '2025-03-22', 'enviado', 302.99),
  (9, 8, '2025-04-04', 'entregado', 602.99),
  (10, 2, '2025-04-17', 'entregado', 168.00),
  (11, 9, '2025-04-29', 'entregado', 449.99),
  (12, 4, '2025-05-08', 'enviado', 198.99),
  (13, 10, '2025-05-19', 'entregado', 599.00),
  (14, 3, '2025-05-27', 'pendiente', 189.00),
  (15, 1, '2025-06-05', 'entregado', 213.00),
  (16, 6, '2025-06-18', 'pendiente', 508.98);

-- Detalle de pedidos (28) — precios idénticos a la tabla productos
INSERT INTO detalle_pedidos (id, pedido_id, producto_id, cantidad, precio_unitario) VALUES
  (1, 1, 1, 1, 1299.00),
  (2, 1, 4, 1, 119.99),
  (3, 2, 2, 1, 449.99),
  (4, 2, 5, 1, 69.50),
  (5, 3, 10, 1, 249.00),
  (6, 4, 3, 1, 599.00),
  (7, 4, 5, 1, 69.50),
  (8, 5, 8, 1, 189.00),
  (9, 6, 13, 1, 329.00),
  (10, 6, 9, 2, 24.99),
  (11, 7, 1, 1, 1299.00),
  (12, 8, 4, 1, 119.99),
  (13, 8, 11, 1, 129.00),
  (14, 8, 6, 1, 54.00),
  (15, 9, 13, 1, 329.00),
  (16, 9, 10, 1, 249.00),
  (17, 9, 9, 1, 24.99),
  (18, 10, 7, 4, 42.00),
  (19, 11, 2, 1, 449.99),
  (20, 12, 5, 2, 69.50),
  (21, 12, 12, 1, 59.99),
  (22, 13, 3, 1, 599.00),
  (23, 14, 8, 1, 189.00),
  (24, 15, 11, 1, 129.00),
  (25, 15, 7, 2, 42.00),
  (26, 16, 13, 1, 329.00),
  (27, 16, 12, 1, 59.99),
  (28, 16, 4, 1, 119.99);

-- Reseñas (14) — 2 con calificación = 1 (ids 5 y 11); algunas con comentario NULL
INSERT INTO resenas (id, producto_id, cliente_id, calificacion, comentario, fecha) VALUES
  (1, 1, 1, 5, 'Excelente rendimiento para desarrollo y multitarea.', '2025-01-20'),
  (2, 4, 1, 5, 'El tacto de las teclas es increíble.', '2025-01-22'),
  (3, 2, 2, 4, 'Muy buena nitidez 4K, el soporte ocupa algo de espacio.', '2025-01-28'),
  (4, 10, 3, 5, 'Cancelación de ruido sobresaliente.', '2025-02-10'),
  (5, 8, 5, 1, 'No se conectó bien con mi red Wi-Fi.', '2025-03-01'),
  (6, 3, 4, 4, NULL, '2025-02-24'),
  (7, 13, 1, 5, 'Muy cómoda para jornadas largas frente al ordenador.', '2025-03-14'),
  (8, 1, 6, 5, 'Llegó rápido y la batería dura todo el día.', '2025-03-25'),
  (9, 7, 2, 4, 'Fácil de configurar desde la app móvil.', '2025-04-22'),
  (10, 2, 9, 5, 'Colores precisos y sin fugas de luz.', '2025-05-05'),
  (11, 6, 7, 1, 'El puerto HDMI dejó de funcionar a la semana.', '2025-04-02'),
  (12, 11, 8, 4, NULL, '2025-04-12'),
  (13, 5, 4, 5, 'Adiós dolor de muñeca.', '2025-05-15'),
  (14, 12, 10, 3, 'Buen sonido para su tamaño, bajos discretos.', '2025-05-29');
`;
