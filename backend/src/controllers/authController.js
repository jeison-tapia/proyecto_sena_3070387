const { pool } = require('../config/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/bcrypt');
const { generateToken, generateRefreshToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Registrar nuevo usuario
 * @route   POST /api/auth/register
 * @access  Private (Solo administradores pueden crear usuarios)
 */
const register = asyncHandler(async (req, res) => {
  const { nombre, apellido, email, password, telefono, rol } = req.body;

  // Validar fortaleza de contraseña
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.valid) {
    return errorResponse(res, passwordValidation.message, 400);
  }

  // Verificar si el usuario ya existe
  const userExists = await pool.query(
    'SELECT id FROM usuarios WHERE email = $1',
    [email.toLowerCase()]
  );

  if (userExists.rows.length > 0) {
    return errorResponse(res, 'El email ya está registrado', 400);
  }

  // Hashear contraseña
  const hashedPassword = await hashPassword(password);

  // Insertar usuario
  const result = await pool.query(
    `INSERT INTO usuarios (nombre, apellido, email, password, telefono, rol, activo)
     VALUES ($1, $2, $3, $4, $5, $6, true)
     RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at`,
    [nombre, apellido, email.toLowerCase(), hashedPassword, telefono, rol]
  );

  const user = result.rows[0];

  // Generar token
  const token = generateToken({
    id: user.id,
    email: user.email,
    rol: user.rol,
  });

  successResponse(
    res,
    {
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        telefono: user.telefono,
        rol: user.rol,
        activo: user.activo,
        created_at: user.created_at,
      },
      token,
    },
    'Usuario registrado exitosamente',
    201
  );
});

/**
 * @desc    Login de usuario
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Buscar usuario por email
  const result = await pool.query(
    'SELECT * FROM usuarios WHERE email = $1',
    [email.toLowerCase()]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Credenciales inválidas', 401);
  }

  const user = result.rows[0];

  // Verificar si el usuario está activo
  if (!user.activo) {
    return errorResponse(res, 'Usuario desactivado. Contacta al administrador', 403);
  }

  // Verificar contraseña
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    return errorResponse(res, 'Credenciales inválidas', 401);
  }

  // Generar token
  const token = generateToken({
    id: user.id,
    email: user.email,
    rol: user.rol,
  });

  // Generar refresh token
  const refreshToken = generateRefreshToken({
    id: user.id,
    email: user.email,
  });

  // Actualizar última conexión (opcional)
  await pool.query(
    'UPDATE usuarios SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
    [user.id]
  );

  successResponse(res, {
    user: {
      id: user.id,
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      telefono: user.telefono,
      rol: user.rol,
      avatar_url: user.avatar_url,
    },
    token,
    refreshToken,
  }, `Bienvenido ${user.nombre} ${user.apellido}`);
});

/**
 * @desc    Obtener perfil del usuario autenticado
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  // req.user viene del middleware de autenticación
  const result = await pool.query(
    `SELECT id, nombre, apellido, email, telefono, rol, avatar_url, activo, created_at
     FROM usuarios 
     WHERE id = $1`,
    [req.user.id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  successResponse(res, result.rows[0], 'Perfil obtenido exitosamente');
});

/**
 * @desc    Actualizar perfil del usuario
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { nombre, apellido, telefono } = req.body;
  const userId = req.user.id;

  const result = await pool.query(
    `UPDATE usuarios 
     SET nombre = COALESCE($1, nombre),
         apellido = COALESCE($2, apellido),
         telefono = COALESCE($3, telefono),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING id, nombre, apellido, email, telefono, rol, avatar_url`,
    [nombre, apellido, telefono, userId]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  successResponse(res, result.rows[0], 'Perfil actualizado exitosamente');
});

/**
 * @desc    Cambiar contraseña
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  // Obtener usuario
  const result = await pool.query(
    'SELECT password FROM usuarios WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  const user = result.rows[0];

  // Verificar contraseña actual
  const isPasswordValid = await comparePassword(currentPassword, user.password);
  if (!isPasswordValid) {
    return errorResponse(res, 'Contraseña actual incorrecta', 401);
  }

  // Validar nueva contraseña
  const passwordValidation = validatePasswordStrength(newPassword);
  if (!passwordValidation.valid) {
    return errorResponse(res, passwordValidation.message, 400);
  }

  // Hashear nueva contraseña
  const hashedPassword = await hashPassword(newPassword);

  // Actualizar contraseña
  await pool.query(
    'UPDATE usuarios SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [hashedPassword, userId]
  );

  successResponse(res, null, 'Contraseña actualizada exitosamente');
});

/**
 * @desc    Logout (cliente debe eliminar el token)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  // En este caso, el logout se maneja en el cliente eliminando el token
  // Opcionalmente podrías implementar un blacklist de tokens
  successResponse(res, null, 'Sesión cerrada exitosamente');
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
};