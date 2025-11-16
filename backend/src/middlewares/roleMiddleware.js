const { errorResponse } = require('../utils/validators');
const config = require('../config/config');

/**
 * Middleware para verificar roles de usuario
 * @param {...string} roles - Roles permitidos para acceder a la ruta
 * @example authorize('administrador')
 * @example authorize('administrador', 'vendedor')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Verificar que el usuario esté autenticado
    if (!req.user) {
      return errorResponse(res, 'No autorizado - Usuario no autenticado', 401);
    }

    // Verificar que el usuario tenga uno de los roles permitidos
    if (!roles.includes(req.user.rol)) {
      return errorResponse(
        res,
        `Acceso denegado - Se requiere rol: ${roles.join(' o ')}`,
        403
      );
    }

    next();
  };
};

/**
 * Middleware para verificar que sea administrador
 */
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'No autorizado - Usuario no autenticado', 401);
  }

  if (req.user.rol !== config.roles.ADMIN) {
    return errorResponse(res, 'Acceso denegado - Solo administradores', 403);
  }

  next();
};

/**
 * Middleware para verificar que sea vendedor o admin
 */
const isVendedor = (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'No autorizado - Usuario no autenticado', 401);
  }

  const allowedRoles = [config.roles.ADMIN, config.roles.VENDEDOR];
  
  if (!allowedRoles.includes(req.user.rol)) {
    return errorResponse(res, 'Acceso denegado - Se requiere rol de vendedor', 403);
  }

  next();
};

/**
 * Middleware para verificar que el usuario sea el dueño del recurso o admin
 * @param {String} userIdField - Campo en req.params que contiene el ID del usuario
 */
const isOwnerOrAdmin = (userIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'No autorizado - Usuario no autenticado', 401);
    }

    const resourceUserId = parseInt(req.params[userIdField]);
    const currentUserId = req.user.id;
    const isAdmin = req.user.rol === config.roles.ADMIN;

    // Permitir si es admin o si es el dueño del recurso
    if (isAdmin || resourceUserId === currentUserId) {
      return next();
    }

    return errorResponse(res, 'Acceso denegado - No tienes permisos para este recurso', 403);
  };
};

module.exports = {
  authorize,
  isAdmin,
  isVendedor,
  isOwnerOrAdmin,
};