'use strict';
// scripts/reset-db.js
// Completely resets the database: drops all tables AND types, clears SequelizeMeta,
// then reruns all migrations from scratch.
//
// Usage:  node scripts/reset-db.js
// Or:     npm run db:fresh
//
// ⚠  This destroys ALL data. Only use in development.

require('dotenv').config();
const { Sequelize } = require('sequelize');
const { execSync }  = require('child_process');

const sequelize = new Sequelize(
  process.env.DB_NAME     || 'harefy_db',
  process.env.DB_USER     || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host:    process.env.DB_HOST || 'localhost',
    port:    parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false,
  }
);

// Every custom ENUM type we created in migrations
const ENUM_TYPES = [
  'user_role',
  'preferred_language',
  'price_type',
  'booking_status',
  'payment_method',
  'payment_status',
  'message_type',
  'notification_type',
];

// Tables in reverse dependency order (children before parents)
const TABLES = [
  'notifications',
  'messages',
  'conversations',
  'reviews',
  'bookings',
  'worker_services',
  'worker_profiles',
  'categories',
  'users',
  '"SequelizeMeta"',   // CLI migration tracking table
];

async function reset() {
  console.log('\n⚠️   DATABASE RESET — all data will be destroyed\n');

  try {
    await sequelize.authenticate();
    console.log('✓  Connected to PostgreSQL');
  } catch (err) {
    console.error('✗  Cannot connect:', err.message);
    process.exit(1);
  }

  // 1. Drop all application tables
  console.log('\n   Dropping tables...');
  for (const table of TABLES) {
    try {
      await sequelize.query(`DROP TABLE IF EXISTS ${table} CASCADE;`);
      console.log(`   ✓  Dropped ${table}`);
    } catch (err) {
      console.warn(`   ⚠  ${table}: ${err.message}`);
    }
  }

  // 2. Drop all custom ENUM types
  console.log('\n   Dropping ENUM types...');
  for (const t of ENUM_TYPES) {
    try {
      await sequelize.query(`DROP TYPE IF EXISTS ${t} CASCADE;`);
      console.log(`   ✓  Dropped type: ${t}`);
    } catch (err) {
      console.warn(`   ⚠  ${t}: ${err.message}`);
    }
  }

  // Also drop any Sequelize-generated enum types (they follow pattern enum_table_col)
  try {
    const [rows] = await sequelize.query(`
      SELECT typname FROM pg_type
      WHERE typtype = 'e'
        AND typname LIKE 'enum_%'
    `);
    for (const row of rows) {
      await sequelize.query(`DROP TYPE IF EXISTS "${row.typname}" CASCADE;`);
      console.log(`   ✓  Dropped auto-enum: ${row.typname}`);
    }
  } catch { /* ignore */ }

  await sequelize.close();

  // 3. Re-run all migrations with the CLI
  console.log('\n   Running migrations...');
  try {
    const output = execSync('npx sequelize-cli db:migrate', {
      stdio: 'pipe',
      encoding: 'utf8',
    });
    console.log(output.trim());
  } catch (err) {
    console.error('✗  Migration failed:\n', err.stdout || err.message);
    process.exit(1);
  }

  console.log('\n🎉  Database reset complete! Tables created from scratch.');
  console.log('   Now run:  npm run seed\n');
}

reset().catch((err) => {
  console.error('Reset failed:', err.message);
  process.exit(1);
});
