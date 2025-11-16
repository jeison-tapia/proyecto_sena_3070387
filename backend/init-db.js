require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function initializeDatabase() {
  try {
    console.log('\n🔧 INICIALIZANDO BASE DE DATOS\n');
    console.log('==========================================');

    // Leer el archivo schema.sql
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Ejecutar el schema
    console.log('📋 Ejecutando schema.sql...\n');
    await pool.query(schema);

    console.log('✅ Schema ejecutado exitosamente\n');

    // Verificar tablas creadas
    const tablesResult = await pool.query(
      `SELECT table_name FROM information_schema.tables 
       WHERE table_schema = 'public' 
       ORDER BY table_name`
    );

    console.log('📊 Tablas creadas:');
    console.log('==========================================');
    tablesResult.rows.forEach((row) => {
      console.log(`  ✓ ${row.table_name}`);
    });

    // Verificar datos iniciales
    const categoriasCount = await pool.query('SELECT COUNT(*) as total FROM categorias');
    const productosCount = await pool.query('SELECT COUNT(*) as total FROM productos');
    const usuariosCount = await pool.query('SELECT COUNT(*) as total FROM usuarios');

    console.log('\n📦 Datos iniciales:');
    console.log('==========================================');
    console.log(`  • Categorías: ${categoriasCount.rows[0].total}`);
    console.log(`  • Productos: ${productosCount.rows[0].total}`);
    console.log(`  • Usuarios: ${usuariosCount.rows[0].total}`);

    console.log('\n==========================================');
    console.log('✅ BASE DE DATOS INICIALIZADA CORRECTAMENTE');
    console.log('==========================================\n');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error al inicializar la base de datos:');
    console.error(error.message);
    console.error('\n💡 Soluciones posibles:');
    console.error('  1. Verifica que PostgreSQL está corriendo');
    console.error('  2. Revisa las credenciales en .env');
    console.error('  3. Asegúrate que la BD "tecnologia" existe\n');
    process.exit(1);
  }
}

initializeDatabase();
