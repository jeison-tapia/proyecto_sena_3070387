const { pool } = require('./src/config/database');

async function listUsers() {
  try {
    const result = await pool.query(
      'SELECT id, nombre, email, rol, activo FROM usuarios ORDER BY id'
    );
    console.log('\nUsers in database:');
    console.log(JSON.stringify(result.rows, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

listUsers();
