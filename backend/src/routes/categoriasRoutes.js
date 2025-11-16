const express = require('express');
const { body, param } = require('express-validator');
const {
  getCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria,
  toggleCategoria,
  getCategoriasStats,
} = require('../controllers/categoriasController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../utils/validators');

const router = express.Router();

// ============================================
// VALIDACIONES
// ============================================

const createCategoriaValidation = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  
  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  
  body('icono')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('El ícono no puede exceder 50 caracteres'),
  
  validate,
];

const updateCategoriaValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),
  
  body('nombre')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  
  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  
  body('icono')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('El ícono no puede exceder 50 caracteres'),
  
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
 * @route   GET /api/categorias/stats
 * @desc    Obtener estadísticas de categorías
 * @access  Private
 * 
 * NOTA: Esta ruta debe ir ANTES de /:id para evitar conflictos
 */
router.get('/stats', protect, getCategoriasStats);

/**
 * @route   GET /api/categorias
 * @desc    Obtener todas las categorías
 * @access  Private
 * @query   activo=true|false (opcional)
 */
router.get('/', protect, getCategorias);

/**
 * @route   GET /api/categorias/:id
 * @desc    Obtener una categoría por ID
 * @access  Private
 */
router.get('/:id', protect, idValidation, getCategoriaById);

// ============================================
// RUTAS DE ADMINISTRADOR
// ============================================

/**
 * @route   POST /api/categorias
 * @desc    Crear nueva categoría
 * @access  Private/Admin
 */
router.post(
  '/',
  protect,
  isAdmin,
  createCategoriaValidation,
  createCategoria
);

/**
 * @route   PUT /api/categorias/:id
 * @desc    Actualizar categoría
 * @access  Private/Admin
 */
router.put(
  '/:id',
  protect,
  isAdmin,
  updateCategoriaValidation,
  updateCategoria
);

/**
 * @route   DELETE /api/categorias/:id
 * @desc    Eliminar categoría (soft delete)
 * @access  Private/Admin
 */
router.delete(
  '/:id',
  protect,
  isAdmin,
  idValidation,
  deleteCategoria
);

/**
 * @route   PATCH /api/categorias/:id/toggle
 * @desc    Activar/Desactivar categoría
 * @access  Private/Admin
 */
router.patch(
  '/:id/toggle',
  protect,
  isAdmin,
  idValidation,
  toggleCategoria
);

module.exports = router;