const { Pool } = require('pg');

let pool;

const testConnection = async () => {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });

    await pool.query('SELECT 1');
    console.log('✅ Database connection successful!');
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
};

const getPool = () => {
  if (!pool) throw new Error('Database not initialized. Call testConnection() first.');
  return pool;
};

module.exports = { testConnection, getPool };
