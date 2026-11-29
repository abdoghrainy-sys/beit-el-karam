const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

let pool;
let isInMemoryFallback = false;

// Path to schema and seed SQL files
const schemaPath = path.join(__dirname, '../../db/schema.sql');
const seedPath = path.join(__dirname, '../../db/seed.sql');

/**
 * Initializes database pool.
 * Connects to PostgreSQL using 'pg'. If PostgreSQL server is not locally running,
 * it seamlessly initializes an in-memory PostgreSQL engine (pg-mem) so development
 * and testing of all endpoints can proceed immediately without blockers.
 */
async function initDb() {
  const isNeonOrCloud = process.env.DATABASE_URL && (
    process.env.DATABASE_URL.includes('neon.tech') ||
    process.env.DATABASE_URL.includes('render.com') ||
    process.env.DATABASE_URL.includes('sslmode=require') ||
    process.env.NODE_ENV === 'production'
  );

  const connectionConfig = {
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'beit_el_karam',
    connectionTimeoutMillis: 5000,
    ssl: isNeonOrCloud ? { rejectUnauthorized: false } : false
  };

  try {
    const testPool = new Pool(connectionConfig);
    // Test connectivity
    await testPool.query('SELECT 1');
    pool = testPool;
    console.log('✅ [PostgreSQL] Connected successfully to PostgreSQL database.');

    // Check if tables already exist
    const tableCheck = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'categories'"
    );

    if (tableCheck.rows.length === 0) {
      console.log('📦 [PostgreSQL] Database tables not found. Initializing schema and seed data...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await pool.query(schemaSql);
      await pool.query(seedSql);
      console.log('🎉 [PostgreSQL] Schema and seed data successfully loaded into PostgreSQL!');
    }
  } catch (err) {
    if (process.env.AUTO_FALLBACK_MEMORY_DB === 'true') {
      console.warn('⚠️ [PostgreSQL Connection Notice]: Local PostgreSQL server at port 5432 is not running.');
      console.log('🔄 [In-Memory Engine]: Initializing embedded PostgreSQL engine (pg-mem) for instant testing...');
      
      const { newDb } = require('pg-mem');
      const db = newDb();

      // Read and execute schema and seed
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      const seedSql = fs.readFileSync(seedPath, 'utf8');

      db.public.none(schemaSql);
      db.public.none(seedSql);

      const pgAdapter = db.adapters.createPg();
      pool = new pgAdapter.Pool();
      isInMemoryFallback = true;

      console.log('✅ [In-Memory Engine]: All 6 categories and Egyptian dishes loaded successfully in-memory!');
      console.log('💡 [Tip for Beginner]: Once you install and start PostgreSQL on your PC, change DB credentials in server/.env and the server will automatically switch to your local PostgreSQL server.');
    } else {
      console.error('❌ [Database Error] Could not connect to PostgreSQL:', err.message);
      throw err;
    }
  }

  return pool;
}

/**
 * Execute parameterized query using pool
 * @param {string} text 
 * @param {Array} params 
 */
async function query(text, params) {
  if (!pool) {
    await initDb();
  }
  return pool.query(text, params);
}

/**
 * Acquire client from pool for transactions (BEGIN, COMMIT, ROLLBACK)
 */
async function getClient() {
  if (!pool) {
    await initDb();
  }
  return pool.connect();
}

module.exports = {
  initDb,
  query,
  getClient,
  getPool: () => pool,
  isInMemory: () => isInMemoryFallback
};
