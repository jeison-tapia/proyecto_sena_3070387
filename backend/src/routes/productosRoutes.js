const express = require('express');
const { body, param } = require('express-validator');
const {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto,
  toggleProducto,
  searchProductos,
  updateStock,
} = require('../controllers/productosController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../utils/validators');

const router = express.Router();

// ============================================
// VALIDACIONES
// ============================================

const createProductoValidation = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('sku')
    .trim()
    .notEmpty()
    .withMessage('El SKU es requerido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El SKU debe tener entre 2 y 50 caracteres'),

  body('categoria_id')
    .isInt({ min: 1 })
    .withMessage('Categoría inválida'),

  body('precio_costo')
    .isFloat({ min: 0 })
    .withMessage('El precio de costo debe ser mayor a 0'),

  body('precio_venta')
    .isFloat({ min: 0 })
    .withMessage('El precio de venta debe ser mayor a 0'),

  body('stock_actual')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El stock debe ser un número positivo'),

  body('stock_minimo')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El stock mínimo debe ser un número positivo'),

  validate,
];

const updateProductoValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),

  body('nombre')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('El nombre debe tener entre 2 y 200 caracteres'),

  body('precio_costo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio de costo debe ser mayor a 0'),

  body('precio_venta')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio de venta debe ser mayor a 0'),

  body('activo')
    .optional()
    .isBoolean()
    .withMessage('Activo debe ser verdadero o falso'),

  validate,
];

const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),

  validate,
];

// ============================================
// RUTAS PÚBLICAS (Requieren autenticación)
// ============================================

/**
 * @route   GET /api/productos
 * @desc    Obtener todos los productos
 * @access  Private
 * @query   categoria_id, activo, search
 */
router.get('/', protect, getProductos);

/**
 * @route   GET /api/productos/search
 * @desc    Buscar productos por nombre o SKU
 * @access  Private
 * @query   q (query string)
 */
router.get('/search', protect, searchProductos);

/**
 * @route   GET /api/productos/:id
 * @desc    Obtener un producto por ID
 * @access  Private
 */
router.get('/:id', protect, idValidation, getProductoById);

// ============================================
// RUTAS DE ADMINISTRADOR
// ============================================

/**
 * @route   POST /api/productos
 * @desc    Crear nuevo producto
 * @access  Private/Admin
 */
router.post('/', protect, isAdmin, createProductoValidation, createProducto);

/**
 * @route   PUT /api/productos/:id
 * @desc    Actualizar producto
 * @access  Private/Admin
 */
router.put('/:id', protect, isAdmin, updateProductoValidation, updateProducto);

/**
 * @route   DELETE /api/productos/:id
 * @desc    Eliminar producto (soft delete)
 * @access  Private/Admin
 */
router.delete('/:id', protect, isAdmin, idValidation, deleteProducto);

/**
 * @route   PATCH /api/productos/:id/toggle
 * @desc    Activar/Desactivar producto
 * @access  Private/Admin
 */
router.patch('/:id/toggle', protect, isAdmin, idValidation, toggleProducto);

/**
 * @route   PATCH /api/productos/:id/stock
 * @desc    Actualizar stock de producto
 * @access  Private/Admin
 */
router.patch('/:id/stock', protect, isAdmin, [
  param('id').isInt({ min: 1 }),
  body('cantidad').isInt(),
  validate,
], updateStock);

module.exports = router;
