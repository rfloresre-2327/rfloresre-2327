const { Pool } = require('pg');

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '');

const pool = hasDatabaseUrl
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false // Obligatorio para conectar con Supabase
      },
      max: 10, // Límite seguro para el plan gratuito de Supabase
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    })  
  : new Pool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT || '5432', 10)
    });

pool.on('connect', () => {
  console.log(`Conectado exitosamente a PostgreSQL (${hasDatabaseUrl ? 'Supabase Cloud SSL' : 'Local'})`);
});

pool.on('error', (err) => {
  console.error('Error inesperado en el Pool de PostgreSQL:', err.message);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};