-- ============================================
-- DATOS INICIALES - TECNOLOGÍA MJ
-- Categorías y Artículos de Tecnología
-- ============================================

-- ============================================
-- CATEGORÍAS DE PRODUCTOS TECNOLÓGICOS
-- ============================================

INSERT INTO categorias (nombre, descripcion, icono, activo) VALUES
('Laptops y Computadoras', 'Portátiles, computadoras de escritorio y todo en uno', 'laptop', true),
('Smartphones y Tablets', 'Teléfonos inteligentes y tablets de todas las marcas', 'smartphone', true),
('Accesorios Tecnológicos', 'Cables, cargadores, fundas, protectores y más', 'cable', true),
('Componentes y Hardware', 'Procesadores, memorias RAM, discos duros, tarjetas gráficas', 'cpu', true),
('Software y Licencias', 'Software original y licencias de programas', 'code', true),
('Redes y Conectividad', 'Routers, switches, módems, puntos de acceso', 'wifi', true),
('Impresoras y Escáneres', 'Impresoras, escáneres y consumibles', 'printer', true),
('Audio y Video', 'Auriculares, parlantes, cámaras, monitores', 'headphones', true);

-- ============================================
-- ARTÍCULOS DE TECNOLOGÍA
-- ============================================

-- Laptops y Computadoras
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Laptop Dell XPS 13', 'Laptop ultraportátil Intel Core i7, 16GB RAM, SSD 512GB, pantalla 13.3" Full HD', 'LAP-DELL-XPS13-001', 1, 850.00, 1299.99, 8, 3, '789123456001', true),
('Laptop HP Pavilion 15', 'Laptop 15.6" Intel Core i5, 8GB RAM, SSD 256GB, ideal para trabajo y estudio', 'LAP-HP-PAV15-001', 1, 450.00, 699.99, 12, 5, '789123456002', true),
('Laptop Lenovo ThinkPad E14', 'Laptop empresarial 14" AMD Ryzen 5, 16GB RAM, SSD 512GB', 'LAP-LEN-THINK-001', 1, 600.00, 899.99, 6, 2, '789123456003', true),
('PC Escritorio Intel Core i7', 'Computadora de escritorio Intel Core i7, 16GB RAM, SSD 512GB + HDD 1TB', 'PC-INTEL-I7-001', 1, 700.00, 1099.99, 4, 2, '789123456004', true);

-- Smartphones y Tablets
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Samsung Galaxy S23', 'Smartphone Android 128GB, pantalla 6.1", cámara 50MP, 5G', 'CEL-SAM-S23-001', 2, 600.00, 899.99, 15, 5, '789123456101', true),
('iPhone 14 Pro', 'Smartphone Apple 128GB, pantalla 6.1" Super Retina, cámara triple 48MP', 'CEL-APP-IP14P-001', 2, 800.00, 1199.99, 10, 3, '789123456102', true),
('Xiaomi Redmi Note 12', 'Smartphone Android 128GB, pantalla 6.67", cámara 50MP, batería 5000mAh', 'CEL-XIA-RN12-001', 2, 200.00, 299.99, 20, 8, '789123456103', true),
('iPad Air 10.9"', 'Tablet Apple 64GB, pantalla 10.9" Liquid Retina, chip M1', 'TAB-APP-IPAD-001', 2, 500.00, 749.99, 8, 3, '789123456104', true),
('Samsung Galaxy Tab S8', 'Tablet Android 128GB, pantalla 11", S Pen incluido', 'TAB-SAM-TABS8-001', 2, 450.00, 699.99, 6, 2, '789123456105', true);

-- Accesorios Tecnológicos
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Mouse Logitech MX Master 3', 'Mouse inalámbrico ergonómico, sensor de alta precisión, batería recargable', 'ACC-LOG-MX3-001', 3, 45.00, 89.99, 25, 10, '789123456201', true),
('Teclado Mecánico RGB Corsair', 'Teclado mecánico gaming con iluminación RGB, switches Cherry MX', 'ACC-COR-KEY-001', 3, 80.00, 149.99, 15, 5, '789123456202', true),
('Cargador USB-C 65W', 'Cargador rápido USB-C 65W, compatible con laptops y smartphones', 'ACC-CHAR-65W-001', 3, 15.00, 29.99, 40, 15, '789123456203', true),
('Funda Protectora iPhone 14', 'Funda de silicona con protección de pantalla, varios colores', 'ACC-FUND-IP14-001', 3, 5.00, 14.99, 50, 20, '789123456204', true),
('Cable USB-C a USB-C 2m', 'Cable USB-C de alta velocidad, 2 metros, soporte carga rápida', 'ACC-CAB-USB2M-001', 3, 8.00, 19.99, 60, 25, '789123456205', true);

-- Componentes y Hardware
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Memoria RAM DDR4 16GB', 'Memoria RAM DDR4 16GB 3200MHz, compatible con la mayoría de PCs', 'COM-RAM-16GB-001', 4, 50.00, 89.99, 30, 10, '789123456301', true),
('SSD Samsung 1TB NVMe', 'Disco sólido SSD 1TB NVMe M.2, velocidad lectura 3500MB/s', 'COM-SSD-1TB-001', 4, 60.00, 109.99, 20, 8, '789123456302', true),
('Tarjeta Gráfica NVIDIA RTX 3060', 'Tarjeta gráfica gaming NVIDIA RTX 3060 12GB GDDR6', 'COM-GPU-RTX30-001', 4, 350.00, 499.99, 5, 2, '789123456303', true),
('Procesador AMD Ryzen 5 5600X', 'Procesador AMD Ryzen 5 5600X, 6 núcleos, 12 hilos, 3.7GHz', 'COM-CPU-RYZ5-001', 4, 150.00, 229.99, 12, 5, '789123456304', true);

-- Software y Licencias
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Microsoft Office 2021 Home', 'Licencia Microsoft Office 2021 Home & Student, 1 PC', 'SOF-MS-OFF21-001', 5, 80.00, 149.99, 20, 10, '789123456401', true),
('Windows 11 Pro OEM', 'Licencia Windows 11 Pro OEM, instalación única', 'SOF-MS-WIN11-001', 5, 100.00, 179.99, 15, 8, '789123456402', true),
('Antivirus Kaspersky 1 Año', 'Licencia antivirus Kaspersky Internet Security, 1 año, 3 dispositivos', 'SOF-KAS-AV1Y-001', 5, 25.00, 49.99, 30, 15, '789123456403', true);

-- Redes y Conectividad
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Router WiFi 6 TP-Link AX3000', 'Router WiFi 6 dual-band 3000Mbps, ideal para hogar y oficina', 'RED-TPL-AX3000-001', 6, 60.00, 99.99, 18, 8, '789123456501', true),
('Switch Gigabit 8 Puertos', 'Switch de red 8 puertos Gigabit, plug and play', 'RED-SW-8P-001', 6, 30.00, 59.99, 25, 10, '789123456502', true),
('Adaptador WiFi USB AC1200', 'Adaptador WiFi USB AC1200, compatible con Windows y Mac', 'RED-ADP-AC12-001', 6, 15.00, 29.99, 35, 15, '789123456503', true);

-- Impresoras y Escáneres
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Impresora HP LaserJet Pro', 'Impresora láser monocromática, WiFi, impresión rápida', 'IMP-HP-LJPRO-001', 7, 150.00, 249.99, 10, 4, '789123456601', true),
('Impresora Epson EcoTank', 'Impresora de tinta continua, WiFi, ideal para oficina', 'IMP-EP-ECOT-001', 7, 200.00, 349.99, 8, 3, '789123456602', true),
('Cartucho HP 305 Negro', 'Cartucho de tinta original HP 305 negro, alta capacidad', 'IMP-HP-305N-001', 7, 20.00, 39.99, 50, 20, '789123456603', true);

-- Audio y Video
INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, codigo_barras, activo) VALUES
('Auriculares Sony WH-1000XM4', 'Auriculares inalámbricos con cancelación de ruido, 30h batería', 'AV-SON-WH1000-001', 8, 250.00, 349.99, 12, 5, '789123456701', true),
('Parlante Bluetooth JBL Flip 6', 'Parlante portátil Bluetooth, resistente al agua, 12h batería', 'AV-JBL-FLIP6-001', 8, 80.00, 129.99, 20, 8, '789123456702', true),
('Monitor LG 27" 4K', 'Monitor 27" 4K UHD IPS, HDR10, ideal para diseño y gaming', 'AV-LG-27-4K-001', 8, 300.00, 449.99, 8, 3, '789123456703', true),
('Webcam Logitech C920 HD', 'Webcam Full HD 1080p, micrófono estéreo, ideal para videollamadas', 'AV-LOG-C920-001', 8, 50.00, 89.99, 25, 10, '789123456704', true);

-- ============================================
-- FIN DE DATOS INICIALES
-- ============================================

SELECT 'Datos iniciales insertados exitosamente.' as mensaje;
SELECT COUNT(*) as total_categorias FROM categorias;
SELECT COUNT(*) as total_productos FROM productos;

