const bcrypt = require('bcryptjs');
const config = require('../config/config');

/**
 * Hashear una contraseña
 * @param {String} password - Contraseña en texto plano
 * @returns {Promise<String>} Contraseña hasheada
 */
const hashPassword = async (password) => {
  try {
    const salt = await bcrypt.genSalt(config.bcrypt.rounds);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error('Error al hashear contraseña:', error);
    throw new Error('Error al procesar contraseña');
  }
};

/**
 * Comparar una contraseña con su hash
 * @param {String} password - Contraseña en texto plano
 * @param {String} hashedPassword - Hash almacenado en la BD
 * @returns {Promise<Boolean>} True si coinciden
 */
const comparePassword = async (password, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    console.error('Error al comparar contraseña:', error);
    throw new Error('Error al verificar contraseña');
  }
};

/**
 * Validar fortaleza de contraseña
 * @param {String} password - Contraseña a validar
 * @returns {Object} { valid: Boolean, message: String }
 */
const validatePasswordStrength = (password) => {
  const minLength = 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) {
    return {
      valid: false,
      message: `La contraseña debe tener al menos ${minLength} caracteres`,
    };
  }

  // Validación básica (puedes hacerla más estricta)
  if (!hasLowerCase || !hasNumbers) {
    return {
      valid: false,
      message: 'La contraseña debe contener letras y números',
    };
  }

  return {
    valid: true,
    message: 'Contraseña válida',
  };
};

module.exports = {
  hashPassword,
  comparePassword,
  validatePasswordStrength,
};