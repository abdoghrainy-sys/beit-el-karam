/**
 * Standalone Database Migration & Seed Runner
 * Usage: node src/db/runSeed.js
 * Works for both local PostgreSQL and Cloud PostgreSQL (Neon / Render)
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const schemaPath = path.join(__dirname, '../../db/schema.sql');
const seedPath = path.join(__dirname, '../../db/seed.sql');

async function runMigrationAndSeed() {
  console.log('🔄 [Beit El Karam] Starting database migration & seed script...');

  const isCloudDb = process.env.DATABASE_URL && (
    process.env.DATABASE_URL.includes('neon.tech') ||
    process.env.DATABASE_URL.includes('render.com') ||
    process.env.NODE_ENV === 'production'
  );

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'beit_el_karam',
    ssl: isCloudDb ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('📡 Connecting to database...');
    await pool.query('SELECT 1');
    console.log('✅ Connection established.');

    console.log('📄 Executing schema.sql (creating tables, constraints, indexes)...');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    console.log('✅ Tables created: users, categories, menu_items, orders, order_items, reservations.');

    console.log('🥗 Executing seed.sql (inserting categories & authentic Egyptian dishes)...');
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    await pool.query(seedSql);
    console.log('✅ Seed data inserted successfully!');

    const countRes = await pool.query('SELECT COUNT(*) FROM menu_items');
    console.log(`🎉 Done! Total menu items in database: ${countRes.rows[0].count}`);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrationAndSeed();
