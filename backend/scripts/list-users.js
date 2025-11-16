const { pool } = require('../src/config/database');

async function list() {
  try {
    const res = await pool.query('SELECT id, nombre, apellido, email, rol, activo, created_at FROM usuarios ORDER BY id');
    console.log('Usuarios en la BD:', res.rows.length);
    console.table(res.rows);
    process.exit(0);
  } catch (err) {
    console.error('Error querying users:', err.message);
    process.exit(1);
  }
}

list();
