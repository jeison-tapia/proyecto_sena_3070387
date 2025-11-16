const { validationResult } = require('express-validator');

/**
 * Middleware para validar los resultados de express-validator
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  
  next();
};

/**
 * Validar email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validar teléfono colombiano
 */
const isValidPhone = (phone) => {
  // Formato: 3001234567 o +573001234567
  const phoneRegex = /^(\+57)?[3][0-9]{9}$/;
  return phoneRegex.test(phone);
};

/**
 * Validar documento (cédula colombiana)
 */
const isValidDocument = (document) => {
  // Solo números, entre 6 y 10 dígitos
  const docRegex = /^[0-9]{6,10}$/;
  return docRegex.test(document);
};

/**
 * Sanitizar string (remover caracteres peligrosos)
 */
const sanitizeString = (str) => {
  if (!str) return '';
  return str
    .trim()
    .replace(/[<>]/g, '') // Remover < y >
    .substring(0, 500); // Limitar longitud
};

/**
 * Validar que un valor esté en un array de opciones
 */
const isInArray = (value, array) => {
  return array.includes(value);
};

/**
 * Validar precio (número positivo con máximo 2 decimales)
 */
const isValidPrice = (price) => {
  const priceRegex = /^\d+(\.\d{1,2})?$/;
  return priceRegex.test(price) && parseFloat(price) >= 0;
};

/**
 * Validar cantidad (número entero positivo)
 */
const isValidQuantity = (quantity) => {
  return Number.isInteger(Number(quantity)) && Number(quantity) >= 0;
};

/**
 * Formatear respuesta de éxito
 */
const successResponse = (res, data, message = 'Operación exitosa', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Formatear respuesta de error
 */
const errorResponse = (res, message = 'Error en la operación', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  validate,
  isValidEmail,
  isValidPhone,
  isValidDocument,
  sanitizeString,
  isInArray,
  isValidPrice,
  isValidQuantity,
  successResponse,
  errorResponse,
};