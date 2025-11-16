const express = require('express');
const cors = require('cors');
const config = require('./config/config');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// ============================================
// CORS CONFIGURADO (CORREGIDO)
// ============================================

const allowedOrigins = new Set([
  config.cors.origin || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000'
]);

app.use(cors({
  origin: (origin, callback) => {
    // Permite herramientas como Postman, Thunder Client
    if (!origin) return callback(null, true);

    // Si está permitido, dejarlo pasar
    if (allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    // En desarrollo permitir cualquier origen (IMPORTANTE)
    if (config.server.env === 'development') {
      console.warn("⚠ CORS: origen no reconocido pero permitido temporalmente:", origin);
      return callback(null, true);
    }

    // En producción sí bloquear
    return callback(new Error('CORS policy: Origin not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

// Permitir preflight OPTIONS en TODAS las rutas
app.options('*', cors());

// ============================================
// PARSERS
// ============================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging de requests
if (config.server.env === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`, {
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  });
}

// ============================================
// RUTAS
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: config.server.env,
  });
});

// Rutas principales
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categorias', require('./routes/categoriasRoutes'));
app.use('/api/productos', require('./routes/productosRoutes'));
app.use('/api/usuarios', require('./routes/usuariosRoutes'));

// ============================================
// MANEJO DE ERRORES
// ============================================

app.use(notFound);
app.use(errorHandler);

module.exports = app;
