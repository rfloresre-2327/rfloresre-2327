const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('supabase')
    ? { rejectUnauthorized: false }
    : false
});

pool.on('connect', () => {
  console.log('✔ Pool de Conexiones PostgreSQL activo');
});

pool.on('error', (err) => {
  console.error('❌ Error inesperado en el Pool de PostgreSQL:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};