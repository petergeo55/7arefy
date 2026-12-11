'use strict';
// src/config/database.js
// Runtime database connection used by the Express server.
// The CLI uses config/config.json separately.
// This file must NOT call sequelize.sync() — migrations own the schema.

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME     || 'harefy_db',
  process.env.DB_USER     || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host:    process.env.DB_HOST || 'localhost',
    port:    parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development'
      ? (sql) => console.log('[SQL]', sql)
      : false,
    pool: {
      max:     10,
      min:      0,
      acquire: 30000,
      idle:    10000,
    },
    define: {
      timestamps:      true,
      underscored:     true,
      freezeTableName: true,
    },
  }
);

module.exports = { sequelize };
