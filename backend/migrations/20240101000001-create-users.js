'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Create the user_role ENUM type first (PostgreSQL requires this)
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE user_role AS ENUM ('customer', 'worker', 'admin');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE preferred_language AS ENUM ('ar', 'en');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );

    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      firebase_uid: {
        type: Sequelize.STRING(128),
        allowNull: true,
        unique: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      name_ar: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      role: {
        type: Sequelize.ENUM('customer', 'worker', 'admin'),
        defaultValue: 'customer',
        allowNull: false,
      },
      avatar_url: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      is_banned: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      preferred_language: {
        type: Sequelize.ENUM('ar', 'en'),
        defaultValue: 'ar',
        allowNull: false,
      },
      fcm_token: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      last_seen: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: true,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: 'Cairo',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    });

    // Indexes
    await queryInterface.addIndex('users', ['email']);
    await queryInterface.addIndex('users', ['role']);
    await queryInterface.addIndex('users', ['is_active', 'is_banned']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS user_role;`);
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS preferred_language;`);
  },
};
