const { pool } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Obtener todas las categorías
 * @route   GET /api/categorias
 * @access  Private
 */
const getCategorias = asyncHandler(async (req, res) => {
  const { activo } = req.query;

  let query = 'SELECT * FROM categorias';
  const params = [];

  // Filtrar por estado activo si se proporciona
  if (activo !== undefined) {
    query += ' WHERE activo = $1';
    params.push(activo === 'true');
  }

  query += ' ORDER BY nombre ASC';

  const result = await pool.query(query, params);

  successResponse(res, {
    total: result.rows.length,
    categorias: result.rows,
  }, 'Categorías obtenidas exitosamente');
});

/**
 * @desc    Obtener una categoría por ID
 * @route   GET /api/categorias/:id
 * @access  Private
 */
const getCategoriaById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    'SELECT * FROM categorias WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Categoría no encontrada', 404);
  }

  successResponse(res, result.rows[0], 'Categoría obtenida exitosamente');
});

/**
 * @desc    Crear nueva categoría
 * @route   POST /api/categorias
 * @access  Private/Admin
 */
const createCategoria = asyncHandler(async (req, res) => {
  const { nombre, descripcion, icono } = req.body;

  // Verificar si ya existe una categoría con ese nombre
  const exists = await pool.query(
    'SELECT id FROM categorias WHERE LOWER(nombre) = LOWER($1)',
    [nombre]
  );

  if (exists.rows.length > 0) {
    return errorResponse(res, 'Ya existe una categoría con ese nombre', 400);
  }

  // Insertar categoría
  const result = await pool.query(
    `INSERT INTO categorias (nombre, descripcion, icono, activo)
     VALUES ($1, $2, $3, true)
     RETURNING *`,
    [nombre, descripcion || null, icono || null]
  );

  successResponse(
    res,
    result.rows[0],
    'Categoría creada exitosamente',
    201
  );
});

/**
 * @desc    Actualizar categoría
 * @route   PUT /api/categorias/:id
 * @access  Private/Admin
 */
const updateCategoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, icono, activo } = req.body;

  // Verificar que la categoría existe
  const categoriaExists = await pool.query(
    'SELECT id FROM categorias WHERE id = $1',
    [id]
  );

  if (categoriaExists.rows.length === 0) {
    return errorResponse(res, 'Categoría no encontrada', 404);
  }

  // Si se cambia el nombre, verificar que no exista otra con ese nombre
  if (nombre) {
    const nombreExists = await pool.query(
      'SELECT id FROM categorias WHERE LOWER(nombre) = LOWER($1) AND id != $2',
      [nombre, id]
    );

    if (nombreExists.rows.length > 0) {
      return errorResponse(res, 'Ya existe otra categoría con ese nombre', 400);
    }
  }

  // Actualizar categoría
  const result = await pool.query(
    `UPDATE categorias
     SET nombre = COALESCE($1, nombre),
         descripcion = COALESCE($2, descripcion),
         icono = COALESCE($3, icono),
         activo = COALESCE($4, activo)
     WHERE id = $5
     RETURNING *`,
    [nombre, descripcion, icono, activo, id]
  );

  successResponse(res, result.rows[0], 'Categoría actualizada exitosamente');
});

/**
 * @desc    Eliminar categoría (soft delete)
 * @route   DELETE /api/categorias/:id
 * @access  Private/Admin
 */
const deleteCategoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query; // Si permanent=true, elimina físicamente

  console.log('🗑️ Eliminando categoría:', { id, permanent, query: req.query });

  // Verificar que la categoría existe
  const categoriaExists = await pool.query(
    'SELECT id, nombre FROM categorias WHERE id = $1',
    [id]
  );

  if (categoriaExists.rows.length === 0) {
    return errorResponse(res, 'Categoría no encontrada', 404);
  }

  // Verificar si hay productos asociados (activos e inactivos)
  const productosAsociados = await pool.query(
    'SELECT COUNT(*) as total FROM productos WHERE categoria_id = $1',
    [id]
  );

  const totalProductos = parseInt(productosAsociados.rows[0].total);
  
  // Si se solicita eliminación permanente
  if (permanent === 'true') {
    // No se puede eliminar permanentemente si tiene productos asociados
    if (totalProductos > 0) {
      return errorResponse(
        res,
        `No se puede eliminar permanentemente. Hay ${totalProductos} producto(s) asociado(s) a esta categoría. Primero elimine o mueva los productos.`,
        400
      );
    }

    // Hard delete - eliminar físicamente
    console.log('🔥 Eliminando permanentemente categoría ID:', id);
    const deleteResult = await pool.query('DELETE FROM categorias WHERE id = $1', [id]);
    console.log('✅ Categoría eliminada permanentemente. Filas afectadas:', deleteResult.rowCount);
    successResponse(res, null, 'Categoría eliminada permanentemente de la base de datos');
  } else {
    // Soft delete - solo desactivar (por defecto)
    if (totalProductos > 0) {
      // Obtener detalles de los productos para el mensaje
      const productosDetalle = await pool.query(
        `SELECT id, nombre, sku, activo 
         FROM productos 
         WHERE categoria_id = $1 
         ORDER BY activo DESC, nombre ASC 
         LIMIT 5`,
        [id]
      );
      
      const productosActivos = productosDetalle.rows.filter(p => p.activo).length;
      const productosInactivos = productosDetalle.rows.filter(p => !p.activo).length;
      
      let mensaje = `No se puede eliminar. Hay ${totalProductos} producto(s) asociado(s) a esta categoría`;
      if (productosActivos > 0 && productosInactivos > 0) {
        mensaje += ` (${productosActivos} activo(s) y ${productosInactivos} inactivo(s))`;
      } else if (productosActivos > 0) {
        mensaje += ` (${productosActivos} activo(s))`;
      } else {
        mensaje += ` (${productosInactivos} inactivo(s))`;
      }
      
      return errorResponse(res, mensaje, 400);
    }

    await pool.query(
      'UPDATE categorias SET activo = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );

    successResponse(res, null, 'Categoría desactivada (soft delete). Puede reactivarse más tarde.');
  }
});

/**
 * @desc    Activar/Desactivar categoría
 * @route   PATCH /api/categorias/:id/toggle
 * @access  Private/Admin
 */
const toggleCategoria = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    `UPDATE categorias
     SET activo = NOT activo
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Categoría no encontrada', 404);
  }

  const estado = result.rows[0].activo ? 'activada' : 'desactivada';
  successResponse(res, result.rows[0], `Categoría ${estado} exitosamente`);
});

/**
 * @desc    Obtener estadísticas de categorías
 * @route   GET /api/categorias/stats
 * @access  Private
 */
const getCategoriasStats = asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT 
      c.id,
      c.nombre,
      c.icono,
      COUNT(p.id) as total_productos,
      COUNT(CASE WHEN p.activo = true THEN 1 END) as productos_activos,
      SUM(CASE WHEN p.activo = true THEN p.stock_actual ELSE 0 END) as stock_total
    FROM categorias c
    LEFT JOIN productos p ON p.categoria_id = c.id
    WHERE c.activo = true
    GROUP BY c.id, c.nombre, c.icono
    ORDER BY total_productos DESC
  `);

  successResponse(res, result.rows, 'Estadísticas obtenidas exitosamente');
});

module.exports = {
  getCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria,
  toggleCategoria,
  getCategoriasStats,
};