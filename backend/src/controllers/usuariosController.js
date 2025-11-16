const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const { isValidEmail } = require('../utils/validators');

// ============================================
// OBTENER TODOS LOS USUARIOS
// ============================================
const getAll = async (req, res, next) => {
  try {
    const query = `
      SELECT id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at
      FROM usuarios
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      message: 'Usuarios obtenidos exitosamente',
      data: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// OBTENER USUARIO POR ID
// ============================================
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at
      FROM usuarios
      WHERE id = $1
    `;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Usuario obtenido exitosamente',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// CREAR USUARIO
// ============================================
const create = async (req, res, next) => {
  try {
    const { nombre, apellido, email, password, telefono, rol } = req.body;

    // Validar campos requeridos
    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, apellido, email y contraseña son requeridos',
      });
    }

    // Validar email
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido',
      });
    }

    // Validar que el email no exista
    const checkEmail = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );

    if (checkEmail.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
      });
    }

    // Validar rol
    const validRoles = ['administrador', 'vendedor', 'gerente'];
    if (rol && !validRoles.includes(rol)) {
      return res.status(400).json({
        success: false,
        message: `Rol inválido. Debe ser uno de: ${validRoles.join(', ')}`,
      });
    }

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar usuario
    const query = `
      INSERT INTO usuarios (nombre, apellido, email, password, telefono, rol, activo)
      VALUES ($1, $2, $3, $4, $5, $6, true)
      RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at
    `;

    const result = await pool.query(query, [
      nombre,
      apellido,
      email,
      hashedPassword,
      telefono || null,
      rol || 'vendedor',
    ]);

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ACTUALIZAR USUARIO
// ============================================
const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, email, telefono, rol } = req.body;

    // Validar que el usuario exista
    const checkUser = await pool.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [id]
    );

    if (checkUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    // Si se intenta cambiar email, validar que no exista otro con ese email
    if (email) {
      const checkEmail = await pool.query(
        'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (checkEmail.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'El email ya está registrado por otro usuario',
        });
      }

      if (!validateEmail(email)) {
        return res.status(400).json({
          success: false,
          message: 'Email inválido',
        });
      }
    }

    // Validar rol
    if (rol) {
      const validRoles = ['administrador', 'vendedor', 'gerente'];
      if (!validRoles.includes(rol)) {
        return res.status(400).json({
          success: false,
          message: `Rol inválido. Debe ser uno de: ${validRoles.join(', ')}`,
        });
      }
    }

    // Construir query dinámicamente
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (nombre !== undefined) {
      updates.push(`nombre = $${paramCount++}`);
      values.push(nombre);
    }
    if (apellido !== undefined) {
      updates.push(`apellido = $${paramCount++}`);
      values.push(apellido);
    }
    if (email !== undefined) {
      updates.push(`email = $${paramCount++}`);
      values.push(email);
    }
    if (telefono !== undefined) {
      updates.push(`telefono = $${paramCount++}`);
      values.push(telefono);
    }
    if (rol !== undefined) {
      updates.push(`rol = $${paramCount++}`);
      values.push(rol);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar',
      });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE usuarios
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at
    `;

    const result = await pool.query(query, values);

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ELIMINAR USUARIO
// ============================================
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { permanent } = req.query;

    // Validar que el usuario exista
    const checkUser = await pool.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [id]
    );

    if (checkUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    // Evitar auto-eliminación
    if (req.user && req.user.id === parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'No puedes eliminar tu propia cuenta',
      });
    }

    if (permanent === 'true') {
      // Eliminación permanente (hard delete)
      await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
    } else {
      // Soft delete (desactivar)
      await pool.query(
        'UPDATE usuarios SET activo = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [id]
      );
    }

    res.status(200).json({
      success: true,
      message: permanent === 'true' ? 'Usuario eliminado permanentemente' : 'Usuario desactivado',
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// TOGGLE ACTIVO/INACTIVO
// ============================================
const toggle = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validar que el usuario exista
    const checkUser = await pool.query(
      'SELECT id, activo FROM usuarios WHERE id = $1',
      [id]
    );

    if (checkUser.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    const currentStatus = checkUser.rows[0].activo;

    // Actualizar estado
    const query = `
      UPDATE usuarios
      SET activo = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at
    `;

    const result = await pool.query(query, [!currentStatus, id]);

    res.status(200).json({
      success: true,
      message: `Usuario ${!currentStatus ? 'activado' : 'desactivado'} exitosamente`,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  deleteUser,
  toggle,
};
