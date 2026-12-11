'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Create price_type ENUM
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE price_type AS ENUM ('hourly', 'fixed', 'negotiable');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );

    await queryInterface.createTable('worker_services', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      worker_profile_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'worker_profiles', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      name_ar: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      price_type: {
        type: Sequelize.ENUM('hourly', 'fixed', 'negotiable'),
        defaultValue: 'hourly',
        allowNull: false,
      },
      estimated_hours: {
        type: Sequelize.DECIMAL(4, 1),
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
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

    await queryInterface.addIndex('worker_services', ['worker_profile_id']);
    await queryInterface.addIndex('worker_services', ['is_active']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('worker_services');
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS price_type;`);
  },
};
