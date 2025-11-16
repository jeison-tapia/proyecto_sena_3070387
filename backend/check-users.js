const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: String(process.env.DB_PASSWORD),
  database: process.env.DB_NAME,
});

(async () => {
  try {
    const res = await pool.query('SELECT id, nombre, email, activo, rol FROM usuarios WHERE id IN (1,3) ORDER BY id');
    console.log('=== DATABASE STATE ===');
    res.rows.forEach(u => {
      console.log(`ID: ${u.id}, Name: ${u.nombre}, Email: ${u.email}, Active: ${u.activo}, Role: ${u.rol}`);
    });
  } catch (err) {
    console.error('Database error:', err);
  } finally {
    await pool.end();
    process.exit(0);
  }
})();
