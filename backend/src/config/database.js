const { Pool } = require('pg');
require('dotenv').config();

// Configuración del pool de conexiones a PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: String(process.env.DB_PASSWORD), // Forzar a string
  database: process.env.DB_NAME,
  max: 20, // Máximo de conexiones en el pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Evento cuando se conecta exitosamente
pool.on('connect', () => {
  console.log('✓ Conectado a la base de datos PostgreSQL');
});

// Evento de error
pool.on('error', (err) => {
  console.error('❌ Error inesperado en la base de datos:', err);
  process.exit(-1);
});

/**
 * Función para probar la conexión
 */
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW(), current_database() as database');
    console.log('✓ Prueba de conexión exitosa');
    console.log(`  - Base de datos: ${result.rows[0].database}`);
    console.log(`  - Hora del servidor: ${result.rows[0].now}`);
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:', error.message);
    return false;
  }
};

/**
 * Función helper para ejecutar queries
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Query ejecutada:', { 
      text: text.substring(0, 50) + '...', 
      duration: `${duration}ms`, 
      rows: res.rowCount 
    });
    return res;
  } catch (error) {
    console.error('❌ Error en query:', error.message);
    throw error;
  }
};

/**
 * Función para obtener un cliente para transacciones
 */
const getClient = async () => {
  const client = await pool.connect();
  const query = client.query.bind(client);
  const release = client.release.bind(client);
  
  // Timeout para liberar automáticamente
  const timeout = setTimeout(() => {
    console.error('⚠️ Cliente no liberado después de 5 segundos');
    client.release();
  }, 5000);
  
  // Wrapping para limpiar el timeout al liberar
  const wrappedRelease = () => {
    clearTimeout(timeout);
    client.release();
  };
  
  client.release = wrappedRelease;
  
  return { client, query, release };
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection
};