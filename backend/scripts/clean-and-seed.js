require('dotenv').config();
const { pool } = require('../src/config/database');
const fs = require('fs');
const path = require('path');

/**
 * Script para limpiar y re-seedear la base de datos
 * Elimina todas las categorías y productos, luego inserta datos nuevos
 */
async function cleanAndSeed() {
  let client;
  
  try {
    console.log('\n===========================================');
    console.log('🧹 LIMPIEZA Y RE-SEED DE BASE DE DATOS');
    console.log('===========================================\n');

    client = await pool.connect();
    
    // ============================================
    // PASO 1: LIMPIAR DATOS
    // ============================================
    console.log('📋 Paso 1: Limpiando datos existentes...');
    
    // Eliminar productos primero (por foreign keys)
    await client.query('DELETE FROM detalles_venta WHERE producto_id IN (SELECT id FROM productos)');
    await client.query('DELETE FROM detalles_compra WHERE producto_id IN (SELECT id FROM productos)');
    await client.query('DELETE FROM productos');
    
    // Eliminar categorías
    await client.query('DELETE FROM categorias');
    
    // Reiniciar secuencias
    await client.query('ALTER SEQUENCE categorias_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE productos_id_seq RESTART WITH 1');
    
    console.log('✅ Datos limpiados exitosamente\n');

    // ============================================
    // PASO 2: INSERTAR NUEVOS DATOS
    // ============================================
    console.log('📋 Paso 2: Insertando nuevos datos...');
    
    const seedsPath = path.join(__dirname, '../../database/seeds.sql');
    const seedsSQL = fs.readFileSync(seedsPath, 'utf8');
    
    // Ejecutar el script de seeds
    await client.query(seedsSQL);
    
    console.log('✅ Datos insertados exitosamente\n');

    // ============================================
    // PASO 3: VERIFICAR
    // ============================================
    console.log('📋 Paso 3: Verificando datos...');
    
    const categoriasResult = await client.query('SELECT COUNT(*) as total FROM categorias');
    const productosResult = await client.query('SELECT COUNT(*) as total FROM productos');
    
    const totalCategorias = categoriasResult.rows[0].total;
    const totalProductos = productosResult.rows[0].total;
    
    console.log(`✅ Categorías creadas: ${totalCategorias}`);
    console.log(`✅ Productos creados: ${totalProductos}\n`);

    // Mostrar categorías
    const categorias = await client.query('SELECT id, nombre, descripcion FROM categorias ORDER BY id');
    console.log('📦 Categorías creadas:');
    categorias.rows.forEach(cat => {
      console.log(`   - [${cat.id}] ${cat.nombre}: ${cat.descripcion}`);
    });

    console.log('\n===========================================');
    console.log('✅ PROCESO COMPLETADO EXITOSAMENTE');
    console.log('===========================================\n');

  } catch (error) {
    console.error('\n❌ Error durante el proceso:');
    console.error(error);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Ejecutar
cleanAndSeed();

