require('dotenv').config();
const { pool } = require('./src/config/database');

async function test() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('Connection successful:', res.rows[0]);
  } catch (error) {
    console.error('Connection error:', error.message);
  } finally {
    pool.end();
  }
}

test();