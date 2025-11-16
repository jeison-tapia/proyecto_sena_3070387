const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * Generar un token JWT
 * @param {Object} payload - Datos a incluir en el token (id, email, rol)
 * @returns {String} Token JWT
 */
const generateToken = (payload) => {
  try {
    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
    return token;
  } catch (error) {
    console.error('Error al generar token:', error);
    throw new Error('Error al generar token de autenticación');
  }
};

/**
 * Verificar y decodificar un token JWT
 * @param {String} token - Token JWT a verificar
 * @returns {Object} Payload decodificado
 */
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expirado');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Token inválido');
    } else {
      throw new Error('Error al verificar token');
    }
  }
};

/**
 * Decodificar un token sin verificar (útil para debugging)
 * @param {String} token - Token JWT
 * @returns {Object} Payload decodificado
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    console.error('Error al decodificar token:', error);
    return null;
  }
};

/**
 * Generar token de refresh (con mayor duración)
 * @param {Object} payload - Datos a incluir
 * @returns {String} Refresh token
 */
const generateRefreshToken = (payload) => {
  try {
    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: '7d', // 7 días
    });
    return token;
  } catch (error) {
    console.error('Error al generar refresh token:', error);
    throw new Error('Error al generar refresh token');
  }
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  generateRefreshToken,
};