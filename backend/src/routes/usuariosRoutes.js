const express = require('express');
const router = express.Router();
const {
  getAll,
  getById,
  create,
  update,
  deleteUser,
  toggle,
} = require('../controllers/usuariosController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin } = require('../middlewares/roleMiddleware');

// ============================================
// RUTAS PROTEGIDAS - TODOS LOS USUARIOS
// ============================================

// GET /api/usuarios - Obtener todos los usuarios (Admin)
router.get('/', protect, isAdmin, getAll);

// GET /api/usuarios/:id - Obtener usuario por ID (Admin o el mismo usuario)
router.get('/:id', protect, getById);

// POST /api/usuarios - Crear nuevo usuario (Admin)
router.post('/', protect, isAdmin, create);

// PUT /api/usuarios/:id - Actualizar usuario (Admin)
router.put('/:id', protect, isAdmin, update);

// DELETE /api/usuarios/:id - Eliminar usuario (Admin)
router.delete('/:id', protect, isAdmin, deleteUser);

// PATCH /api/usuarios/:id/toggle - Activar/Desactivar usuario (Admin)
router.patch('/:id/toggle', protect, isAdmin, toggle);

module.exports = router;
