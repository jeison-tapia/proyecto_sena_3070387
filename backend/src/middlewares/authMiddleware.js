const { verifyToken } = require('../utils/jwt');
const { pool } = require('../config/database');
const { errorResponse } = require('../utils/validators');

/**
 * Middleware para proteger rutas - Verificar que el usuario esté autenticado
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Verificar si el token viene en el header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      // Extraer el token
      token = req.headers.authorization.split(' ')[1];
    }

    // Si no hay token
    if (!token) {
      return errorResponse(res, 'No autorizado - Token no proporcionado', 401);
    }

    // Verificar y decodificar el token
    const decoded = verifyToken(token);

    // Buscar el usuario en la base de datos
    const result = await pool.query(
      'SELECT id, nombre, apellido, email, rol, activo FROM usuarios WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, 'Usuario no encontrado', 404);
    }

    const user = result.rows[0];

    // Verificar si el usuario está activo
    if (!user.activo) {
      return errorResponse(res, 'Usuario desactivado', 403);
    }

    // Adjuntar usuario al request
    req.user = user;

    next();
  } catch (error) {
    console.error('Error en middleware de autenticación:', error);
    
    if (error.message === 'Token expirado') {
      return errorResponse(res, 'Token expirado - Por favor inicia sesión nuevamente', 401);
    } else if (error.message === 'Token inválido') {
      return errorResponse(res, 'Token inválido', 401);
    }
    
    return errorResponse(res, 'No autorizado - Error de autenticación', 401);
  }
};

/**
 * Middleware opcional - Si hay token lo verifica, sino continúa
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);
      const result = await pool.query(
        'SELECT id, nombre, apellido, email, rol, activo FROM usuarios WHERE id = $1',
        [decoded.id]
      );

      if (result.rows.length > 0 && result.rows[0].activo) {
        req.user = result.rows[0];
      }
    }

    next();
  } catch (error) {
    // Si hay error, simplemente no autenticamos pero dejamos continuar
    next();
  }
};

module.exports = {
  protect,
  optionalAuth,
};