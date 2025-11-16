require('dotenv').config();

const config = {
  // Configuración del servidor
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },

  // Configuración de la base de datos
  database: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },

  // Configuración JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  // Configuración CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },

  // Configuración Bcrypt
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
  },

  // Configuración de paginación
  pagination: {
    defaultLimit: 10,
    maxLimit: 100,
  },

  // Roles del sistema
  roles: {
    ADMIN: 'administrador',
    VENDEDOR: 'vendedor',
  },

  // Estados de las entidades
  estados: {
    venta: {
      COMPLETADA: 'completada',
      CANCELADA: 'cancelada',
      PENDIENTE: 'pendiente',
      DEVUELTA: 'devuelta',
    },
    compra: {
      PENDIENTE: 'pendiente',
      RECIBIDA: 'recibida',
      CANCELADA: 'cancelada',
    },
    devolucion: {
      PENDIENTE: 'pendiente',
      APROBADA: 'aprobada',
      RECHAZADA: 'rechazada',
    },
  },

  // Configuración de impuestos
  impuestos: {
    IVA: 0.19, // 19%
  },

  // Tipos de documento
  tiposDocumento: {
    cliente: ['CC', 'CE', 'NIT', 'PASAPORTE'],
    proveedor: ['NIT', 'RUT', 'CEDULA'],
  },

  // Métodos de pago por defecto
  metodosPago: [
    'Efectivo',
    'Tarjeta de Crédito',
    'Tarjeta de Débito',
    'Transferencia Bancaria',
    'Nequi',
    'Daviplata',
    'PSE',
    'Crédito'
  ],
};

module.exports = config;