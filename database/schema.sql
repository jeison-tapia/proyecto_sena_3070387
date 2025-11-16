-- ============================================
-- SCHEMA DE BASE DE DATOS - TECNOLOGÍA MJ
-- Sistema de Ventas e Inventarios
-- ============================================

-- Eliminar tablas si existen (en orden inverso de dependencia)
DROP TABLE IF EXISTS detalles_venta;
DROP TABLE IF EXISTS detalles_compra;
DROP TABLE IF EXISTS devoluciones;
DROP TABLE IF EXISTS ventas;
DROP TABLE IF EXISTS compras;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;
DROP VIEW IF EXISTS categorias_stats;
-- ============================================
-- TABLA: USUARIOS
-- ============================================
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  avatar_url VARCHAR(500),
  rol VARCHAR(50) NOT NULL DEFAULT 'vendedor', -- 'administrador', 'vendedor', 'gerente'
  activo BOOLEAN DEFAULT true,
  ultimo_acceso TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para usuarios
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);

-- ============================================
-- TABLA: CATEGORIAS
-- ============================================
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  icono VARCHAR(50), -- Ej: 'shopping-bag', 'laptop', etc. para lucide-react
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para categorías
CREATE INDEX idx_categorias_nombre ON categorias(nombre);
CREATE INDEX idx_categorias_activo ON categorias(activo);

-- ============================================
-- TABLA: PRODUCTOS
-- ============================================
CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT,
  sku VARCHAR(50) UNIQUE NOT NULL,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id),
  precio_costo NUMERIC(10, 2) NOT NULL,
  precio_venta NUMERIC(10, 2) NOT NULL,
  stock_actual INTEGER NOT NULL DEFAULT 0,
  stock_minimo INTEGER NOT NULL DEFAULT 10,
  imagen_url VARCHAR(500),
  codigo_barras VARCHAR(50),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para productos
CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_sku ON productos(sku);
CREATE INDEX idx_productos_activo ON productos(activo);
CREATE INDEX idx_productos_nombre ON productos(nombre);

-- ============================================
-- TABLA: VENTAS
-- ============================================
CREATE TABLE ventas (
  id SERIAL PRIMARY KEY,
  numero_venta VARCHAR(50) UNIQUE NOT NULL,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  cliente_nombre VARCHAR(150),
  cliente_email VARCHAR(120),
  cliente_telefono VARCHAR(20),
  cliente_documento VARCHAR(20),
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  impuesto NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  metodo_pago VARCHAR(50) NOT NULL, -- 'efectivo', 'tarjeta', 'transferencia', etc.
  estado VARCHAR(50) NOT NULL DEFAULT 'completada', -- 'completada', 'cancelada', 'pendiente', 'devuelta'
  notas TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para ventas
CREATE INDEX idx_ventas_usuario ON ventas(usuario_id);
CREATE INDEX idx_ventas_estado ON ventas(estado);
CREATE INDEX idx_ventas_fecha ON ventas(created_at);

-- ============================================
-- TABLA: DETALLES_VENTA
-- ============================================
CREATE TABLE detalles_venta (
  id SERIAL PRIMARY KEY,
  venta_id INTEGER NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC(10, 2) NOT NULL,
  descuento NUMERIC(10, 2) NOT NULL DEFAULT 0,
  subtotal NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para detalles_venta
CREATE INDEX idx_detalles_venta_venta ON detalles_venta(venta_id);
CREATE INDEX idx_detalles_venta_producto ON detalles_venta(producto_id);

-- ============================================
-- TABLA: COMPRAS
-- ============================================
CREATE TABLE compras (
  id SERIAL PRIMARY KEY,
  numero_compra VARCHAR(50) UNIQUE NOT NULL,
  proveedor_nombre VARCHAR(150) NOT NULL,
  proveedor_email VARCHAR(120),
  proveedor_telefono VARCHAR(20),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  impuesto NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  estado VARCHAR(50) NOT NULL DEFAULT 'pendiente', -- 'pendiente', 'recibida', 'cancelada'
  fecha_esperada DATE,
  notas TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para compras
CREATE INDEX idx_compras_usuario ON compras(usuario_id);
CREATE INDEX idx_compras_estado ON compras(estado);
CREATE INDEX idx_compras_fecha ON compras(created_at);

-- ============================================
-- TABLA: DETALLES_COMPRA
-- ============================================
CREATE TABLE detalles_compra (
  id SERIAL PRIMARY KEY,
  compra_id INTEGER NOT NULL REFERENCES compras(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC(10, 2) NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para detalles_compra
CREATE INDEX idx_detalles_compra_compra ON detalles_compra(compra_id);
CREATE INDEX idx_detalles_compra_producto ON detalles_compra(producto_id);

-- ============================================
-- TABLA: DEVOLUCIONES
-- ============================================
CREATE TABLE devoluciones (
  id SERIAL PRIMARY KEY,
  numero_devolucion VARCHAR(50) UNIQUE NOT NULL,
  venta_id INTEGER REFERENCES ventas(id),
  compra_id INTEGER REFERENCES compras(id),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  motivo TEXT NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'pendiente', -- 'pendiente', 'aprobada', 'rechazada'
  total NUMERIC(12, 2) NOT NULL,
  notas TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para devoluciones
CREATE INDEX idx_devoluciones_venta ON devoluciones(venta_id);
CREATE INDEX idx_devoluciones_compra ON devoluciones(compra_id);
CREATE INDEX idx_devoluciones_usuario ON devoluciones(usuario_id);
CREATE INDEX idx_devoluciones_estado ON devoluciones(estado);

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar categorías de ejemplo
INSERT INTO categorias (nombre, descripcion, icono, activo) VALUES
('Electrónica', 'Dispositivos y componentes electrónicos', 'cpu', true),
('Ropa', 'Prendas de vestir y accesorios', 'shirt', true),
('Alimentos', 'Productos alimenticios y bebidas', 'apple', true),
('Libros', 'Libros y material de lectura', 'book', true),
('Hogar', 'Artículos para el hogar', 'home', true),
('Deportes', 'Equipos y artículos deportivos', 'dumbbell', true);

-- Insertar productos de ejemplo
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Laptop Dell XPS 13', 'Laptop ultraportátil de 13 pulgadas', 'LAPTOP-DELL-001', 1, 600.00, 999.99, 5, 2, '123456789012', true),
('Mouse Logitech MX Master', 'Mouse inalámbrico ergonómico', 'MOUSE-LOG-001', 1, 60.00, 99.99, 15, 5, '123456789013', true),
('Teclado Mecánico RGB', 'Teclado mecánico con iluminación RGB', 'TECLADO-RGB-001', 1, 80.00, 149.99, 10, 3, '123456789014', true),
('Camiseta Básica Negra', 'Camiseta de algodón 100% - Talla M', 'CAMISETA-BAS-001', 2, 5.00, 14.99, 50, 10, '123456789015', true),
('Pantalón Jeans Azul', 'Pantalón denim clásico - Talla 32', 'PANTALON-JEAN-001', 2, 15.00, 39.99, 30, 5, '123456789016', true),
('Café Premium 500g', 'Granos de café premium molido', 'CAFE-PREM-001', 3, 5.00, 12.99, 100, 20, '123456789017', true),
('El Quijote Edición Lujo', 'Novela clásica de Miguel de Cervantes', 'LIBRO-QUIJ-001', 4, 15.00, 34.99, 8, 2, '123456789018', true),
('Almohada Memory Foam', 'Almohada ergonómica de espuma con memoria', 'ALMOHADA-MEM-001', 5, 25.00, 59.99, 12, 4, '123456789019', true),
('Mancuerna Ajustable 10kg', 'Juego de mancuernas ajustables', 'MANCUERNA-10K-001', 6, 30.00, 79.99, 20, 5, '123456789020', true);

-- Crear vista para estadísticas de categorías
CREATE VIEW categorias_stats AS
SELECT 
  c.id,
  c.nombre,
  COUNT(p.id) as total_productos,
  SUM(CASE WHEN p.activo = true THEN 1 ELSE 0 END) as productos_activos,
  SUM(p.stock_actual) as stock_total,
  MIN(p.precio_venta) as precio_minimo,
  MAX(p.precio_venta) as precio_maximo,
  AVG(p.precio_venta) as precio_promedio
FROM categorias c
LEFT JOIN productos p ON c.id = p.categoria_id
GROUP BY c.id, c.nombre;

-- ============================================
-- FIN DEL SCHEMA
-- ============================================
