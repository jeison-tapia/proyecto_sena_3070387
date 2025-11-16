require('dotenv').config();
const { Pool } = require('pg');
const { hashPassword } = require('./src/utils/bcrypt');

console.log('🔍 DIAGNÓSTICO DE CONEXIÓN A POSTGRESQL\n');
console.log('==========================================');
console.log('Configuración detectada:');
console.log('==========================================');
console.log('DB_HOST:     ', process.env.DB_HOST);
console.log('DB_PORT:     ', process.env.DB_PORT);
console.log('DB_USER:     ', process.env.DB_USER);
console.log('DB_PASSWORD: ', process.env.DB_PASSWORD ? '***oculta*** (longitud: ' + process.env.DB_PASSWORD.length + ')' : '❌ NO DEFINIDA');
console.log('DB_NAME:     ', process.env.DB_NAME);
console.log('==========================================\n');

// Verificar que la password existe (permitir vacía para trust auth)
if (process.env.DB_PASSWORD === undefined) {
  console.error('❌ ERROR: DB_PASSWORD no está definida en el archivo .env');
  console.log('\n💡 Solución:');
  console.log('1. Abre el archivo backend/.env');
  console.log('2. Asegúrate de tener la línea:');
  console.log('   DB_PASSWORD=tu_password_aqui');
  console.log('3. Reemplaza "tu_password_aqui" con tu contraseña real de PostgreSQL');
  console.log('4. Si usas trust authentication, deja vacío: DB_PASSWORD=\n');
  process.exit(1);
}

// Verificar que sea una string
if (typeof process.env.DB_PASSWORD !== 'string') {
  console.error('❌ ERROR: DB_PASSWORD no es una cadena de texto válida');
  process.exit(1);
}

console.log('✓ Contraseña cargada correctamente\n');

// Intentar conexión
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function createAdmin() {
  try {
    console.log('🔐 Creando usuario administrador...\n');

// Verificar si ya existe
const exists = await pool.query(
  'SELECT id FROM usuarios WHERE email = $1',
  ['jeison@tecnologia.com']  // ✅ CAMBIADO
);

if (exists.rows.length > 0) {
  console.log('⚠️  El usuario admin ya existe');
  console.log('Email: jeison@tecnologia.com');  // ✅ CAMBIADO
  console.log('ID:', exists.rows[0].id);
  return;
}

   // Hashear contraseña
const hashedPassword = await hashPassword('admin123');

// Insertar usuario
const result = await pool.query(
  `INSERT INTO usuarios (nombre, apellido, email, password, telefono, rol, activo)
   VALUES ($1, $2, $3, $4, $5, $6, true)
   RETURNING id, nombre, apellido, email, rol, created_at`,
  ['Admin', 'Sistema', 'jeison@tecnologia.com', hashedPassword, '3001234567', 'administrador']
);

    const user = result.rows[0];

console.log('✅ Usuario administrador creado exitosamente!\n');
console.log('==========================================');
console.log('📧 Email:    ', user.email);
console.log('🔑 Password: ', 'admin123');  // ✅ CAMBIADO
console.log('👤 Rol:      ', user.rol);
console.log('🆔 ID:       ', user.id);
console.log('📅 Creado:   ', user.created_at);
console.log('==========================================\n');

  } catch (error) {
    console.error('❌ Error al crear usuario admin:', error.message);
    throw error;
  }
}

async function testConnection() {
  try {
    console.log('🔌 Intentando conectar a PostgreSQL...\n');
    
    const client = await pool.connect();
    const result = await client.query('SELECT NOW(), current_database() as database, current_user');
    
    console.log('==========================================');
    console.log('✅ CONEXIÓN EXITOSA');
    console.log('==========================================');
    console.log('Base de datos:  ', result.rows[0].database);
    console.log('Usuario:        ', result.rows[0].current_user);
    console.log('Hora servidor:  ', result.rows[0].now);
    console.log('==========================================\n');
    
    client.release();
    
    console.log('✅ Todo está configurado correctamente');
    console.log('💡 Ahora creando usuario administrador...\n');

    // Ahora crear el admin
    await createAdmin();
  } catch (error) {
    console.log('==========================================');
    console.error('❌ ERROR DE CONEXIÓN');
    console.log('==========================================');
    console.error('Mensaje:', error.message);
    console.log('==========================================\n');
    
    if (error.message.includes('password')) {
      console.log('💡 Soluciones posibles:\n');
      console.log('1. Verifica que la contraseña en .env sea correcta');
      console.log('2. Asegúrate de NO usar comillas en el .env:');
      console.log('   ✅ CORRECTO:   DB_PASSWORD=mipassword');
      console.log('   ❌ INCORRECTO: DB_PASSWORD="mipassword"');
      console.log('');
      console.log('3. Prueba conectarte manualmente para verificar tu password:');
      console.log('   psql -U postgres -d tecnologia_mj');
      console.log('');
    } else if (error.message.includes('does not exist')) {
      console.log('💡 La base de datos no existe. Créala con:');
      console.log('   psql -U postgres -c "CREATE DATABASE tecnologia"');
      console.log('');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 PostgreSQL no está corriendo. Inícialo con:');
      console.log('   - Windows: Busca "Services" → PostgreSQL → Start');
      console.log('   - Linux: sudo systemctl start postgresql');
      console.log('   - Mac: brew services start postgresql');
      console.log('');
    }
    
    process.exit(1);
  }
}

testConnection();