const pool = require('./src/config/database');

async function fixInactiveAdmin() {
  try {
    console.log('\n===========================================');
    console.log('🔧 FIXING INACTIVE ADMIN');
    console.log('===========================================\n');

    // Activate the admin user (jeison@tecnologia.com - ID 3)
    const result = await pool.query(
      'UPDATE usuarios SET activo = true WHERE id = 3 RETURNING id, nombre, email, activo'
    );

    if (result.rows.length > 0) {
      console.log('✅ Admin reactivated:');
      console.log('   ID:', result.rows[0].id);
      console.log('   Name:', result.rows[0].nombre);
      console.log('   Email:', result.rows[0].email);
      console.log('   Status:', result.rows[0].activo ? 'Active' : 'Inactive');
    } else {
      console.log('❌ User not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixInactiveAdmin();
