const { pool } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Obtener todos los productos
 * @route   GET /api/productos
 * @access  Private
 */
const getProductos = asyncHandler(async (req, res) => {
  const { categoria_id, activo, limit = 20, offset = 0 } = req.query;

  let query = `
    SELECT p.*, c.nombre as categoria_nombre
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
  `;
  const params = [];
  const conditions = [];

  if (categoria_id) {
    conditions.push(`p.categoria_id = $${params.length + 1}`);
    params.push(parseInt(categoria_id));
  }

  if (activo !== undefined) {
    conditions.push(`p.activo = $${params.length + 1}`);
    params.push(activo === 'true');
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY p.nombre ASC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
  params.push(parseInt(limit), parseInt(offset));

  const result = await pool.query(query, params);

  // Obtener total
  let countQuery = 'SELECT COUNT(*) as total FROM productos p';
  const countParams = [];
  const countConditions = [];

  if (categoria_id) {
    countConditions.push(`p.categoria_id = $${countParams.length + 1}`);
    countParams.push(parseInt(categoria_id));
  }

  if (activo !== undefined) {
    countConditions.push(`p.activo = $${countParams.length + 1}`);
    countParams.push(activo === 'true');
  }

  if (countConditions.length > 0) {
    countQuery += ' WHERE ' + countConditions.join(' AND ');
  }

  const countResult = await pool.query(countQuery, countParams);

  successResponse(res, {
    total: countResult.rows[0].total,
    limit: parseInt(limit),
    offset: parseInt(offset),
    productos: result.rows,
  }, 'Productos obtenidos exitosamente');
});

/**
 * @desc    Obtener un producto por ID
 * @route   GET /api/productos/:id
 * @access  Private
 */
const getProductoById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    `SELECT p.*, c.nombre as categoria_nombre
     FROM productos p
     LEFT JOIN categorias c ON p.categoria_id = c.id
     WHERE p.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Producto no encontrado', 404);
  }

  successResponse(res, result.rows[0], 'Producto obtenido exitosamente');
});

/**
 * @desc    Crear nuevo producto
 * @route   POST /api/productos
 * @access  Private/Admin
 */
const createProducto = asyncHandler(async (req, res) => {
  const { nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, imagen_url, codigo_barras } = req.body;

  // Verificar si el SKU ya existe
  const skuExists = await pool.query(
    'SELECT id FROM productos WHERE LOWER(sku) = LOWER($1)',
    [sku]
  );

  if (skuExists.rows.length > 0) {
    return errorResponse(res, 'Ya existe un producto con ese SKU', 400);
  }

  // Verificar que la categoría existe
  const categoriaExists = await pool.query(
    'SELECT id FROM categorias WHERE id = $1',
    [categoria_id]
  );

  if (categoriaExists.rows.length === 0) {
    return errorResponse(res, 'Categoría no encontrada', 404);
  }

  // Insertar producto
  const result = await pool.query(
    `INSERT INTO productos (nombre, descripcion, sku, categoria_id, precio_costo, precio_venta, stock_actual, stock_minimo, imagen_url, codigo_barras, activo)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
     RETURNING *`,
    [nombre, descripcion || null, sku, categoria_id, precio_costo, precio_venta, stock_actual || 0, stock_minimo || 10, imagen_url || null, codigo_barras || null]
  );

  successResponse(res, result.rows[0], 'Producto creado exitosamente', 201);
});

/**
 * @desc    Actualizar producto
 * @route   PUT /api/productos/:id
 * @access  Private/Admin
 */
const updateProducto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, sku, precio_costo, precio_venta, stock_minimo, imagen_url, codigo_barras, activo } = req.body;

  // Verificar que el producto existe
  const productoExists = await pool.query(
    'SELECT id FROM productos WHERE id = $1',
    [id]
  );

  if (productoExists.rows.length === 0) {
    return errorResponse(res, 'Producto no encontrado', 404);
  }

  // Si se cambia el SKU, verificar que no exista otro con ese SKU
  if (sku) {
    const skuExists = await pool.query(
      'SELECT id FROM productos WHERE LOWER(sku) = LOWER($1) AND id != $2',
      [sku, id]
    );

    if (skuExists.rows.length > 0) {
      return errorResponse(res, 'Ya existe otro producto con ese SKU', 400);
    }
  }

  // Actualizar producto
  const result = await pool.query(
    `UPDATE productos
     SET nombre = COALESCE($1, nombre),
         descripcion = COALESCE($2, descripcion),
         sku = COALESCE($3, sku),
         precio_costo = COALESCE($4, precio_costo),
         precio_venta = COALESCE($5, precio_venta),
         stock_minimo = COALESCE($6, stock_minimo),
         imagen_url = COALESCE($7, imagen_url),
         codigo_barras = COALESCE($8, codigo_barras),
         activo = COALESCE($9, activo),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $10
     RETURNING *`,
    [nombre, descripcion, sku, precio_costo, precio_venta, stock_minimo, imagen_url, codigo_barras, activo, id]
  );

  successResponse(res, result.rows[0], 'Producto actualizado exitosamente');
});

/**
 * @desc    Eliminar producto (soft delete por defecto, hard delete si se especifica)
 * @route   DELETE /api/productos/:id?permanent=true
 * @access  Private/Admin
 */
const deleteProducto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query; // Si permanent=true, elimina físicamente

  // Verificar que el producto existe
  const productoExists = await pool.query(
    'SELECT id, nombre FROM productos WHERE id = $1',
    [id]
  );

  if (productoExists.rows.length === 0) {
    return errorResponse(res, 'Producto no encontrado', 404);
  }

  // Si se solicita eliminación permanente
  if (permanent === 'true') {
    // Verificar si hay ventas asociadas
    const ventasAsociadas = await pool.query(
      'SELECT COUNT(*) as total FROM detalles_venta WHERE producto_id = $1',
      [id]
    );

    if (parseInt(ventasAsociadas.rows[0].total) > 0) {
      return errorResponse(
        res,
        'No se puede eliminar permanentemente. El producto tiene ventas asociadas. Use eliminación suave (soft delete).',
        400
      );
    }

    // Verificar si hay compras asociadas
    const comprasAsociadas = await pool.query(
      'SELECT COUNT(*) as total FROM detalles_compra WHERE producto_id = $1',
      [id]
    );

    if (parseInt(comprasAsociadas.rows[0].total) > 0) {
      return errorResponse(
        res,
        'No se puede eliminar permanentemente. El producto tiene compras asociadas. Use eliminación suave (soft delete).',
        400
      );
    }

    // Hard delete - eliminar físicamente
    await pool.query('DELETE FROM productos WHERE id = $1', [id]);
    successResponse(res, null, 'Producto eliminado permanentemente de la base de datos');
  } else {
    // Soft delete - solo desactivar (por defecto)
    await pool.query(
      'UPDATE productos SET activo = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );
    successResponse(res, null, 'Producto desactivado (soft delete). Puede reactivarse más tarde.');
  }
});

/**
 * @desc    Activar/Desactivar producto
 * @route   PATCH /api/productos/:id/toggle
 * @access  Private/Admin
 */
const toggleProducto = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    `UPDATE productos
     SET activo = NOT activo, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Producto no encontrado', 404);
  }

  const estado = result.rows[0].activo ? 'activado' : 'desactivado';
  successResponse(res, result.rows[0], `Producto ${estado} exitosamente`);
});

/**
 * @desc    Buscar productos por nombre o SKU
 * @route   GET /api/productos/search
 * @access  Private
 */
const searchProductos = asyncHandler(async (req, res) => {
  const { q, limit = 10 } = req.query;

  if (!q || q.length < 2) {
    return errorResponse(res, 'Ingresa al menos 2 caracteres para buscar', 400);
  }

  const searchTerm = `%${q}%`;

  const result = await pool.query(
    `SELECT p.*, c.nombre as categoria_nombre
     FROM productos p
     LEFT JOIN categorias c ON p.categoria_id = c.id
     WHERE (LOWER(p.nombre) LIKE LOWER($1) OR LOWER(p.sku) LIKE LOWER($1))
     AND p.activo = true
     ORDER BY p.nombre ASC
     LIMIT $2`,
    [searchTerm, parseInt(limit)]
  );

  successResponse(res, {
    total: result.rows.length,
    productos: result.rows,
  }, 'Búsqueda realizada exitosamente');
});

/**
 * @desc    Actualizar stock de producto
 * @route   PATCH /api/productos/:id/stock
 * @access  Private/Admin
 */
const updateStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { cantidad } = req.body;

  // Obtener producto
  const result = await pool.query(
    'SELECT stock_actual FROM productos WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Producto no encontrado', 404);
  }

  const nuevoStock = result.rows[0].stock_actual + parseInt(cantidad);

  if (nuevoStock < 0) {
    return errorResponse(res, 'Stock insuficiente para esta operación', 400);
  }

  // Actualizar stock
  const updateResult = await pool.query(
    `UPDATE productos
     SET stock_actual = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [nuevoStock, id]
  );

  successResponse(res, updateResult.rows[0], 'Stock actualizado exitosamente');
});

module.exports = {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto,
  toggleProducto,
  searchProductos,
  updateStock,
};
