-- ============================================
-- SCRIPT DE LIMPIEZA - TECNOLOGÍA MJ
-- Elimina todas las categorías y productos
-- ============================================

-- Eliminar productos primero (por la foreign key)
DELETE FROM detalles_venta WHERE producto_id IN (SELECT id FROM productos);
DELETE FROM detalles_compra WHERE producto_id IN (SELECT id FROM productos);
DELETE FROM productos;

-- Eliminar categorías
DELETE FROM categorias;

-- Reiniciar secuencias
ALTER SEQUENCE categorias_id_seq RESTART WITH 1;
ALTER SEQUENCE productos_id_seq RESTART WITH 1;

-- Mensaje de confirmación
SELECT 'Datos limpiados exitosamente. Categorías y productos eliminados.' as mensaje;

