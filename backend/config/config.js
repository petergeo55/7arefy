// Used by sequelize-cli (migrations). Reads the same .env as the server.
require('dotenv').config();

const define = { timestamps: true, underscored: true, freezeTableName: true };
const local = {
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME     || 'harefy_db',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  dialect:  'postgres',
  logging:  false,
  define,
};

module.exports = {
  development: local,
  test:        local,
  production: {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
    define,
    logging: false,
  },
};
