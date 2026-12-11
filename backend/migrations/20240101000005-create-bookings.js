'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE booking_status AS ENUM ('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE payment_method AS ENUM ('cash', 'online', 'wallet');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );
    await queryInterface.sequelize.query(
      `DO $$ BEGIN
         CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded');
       EXCEPTION WHEN duplicate_object THEN NULL;
       END $$;`
    );

    await queryInterface.createTable('bookings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      booking_number: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },
      customer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      worker_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      worker_service_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'worker_services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      status: {
        type: Sequelize.ENUM('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'),
        defaultValue: 'pending',
        allowNull: false,
      },
      scheduled_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      estimated_price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      final_price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      platform_fee: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 15,
        allowNull: false,
      },
      payment_method: {
        type: Sequelize.ENUM('cash', 'online', 'wallet'),
        defaultValue: 'cash',
        allowNull: false,
      },
      payment_status: {
        type: Sequelize.ENUM('pending', 'paid', 'refunded'),
        defaultValue: 'pending',
        allowNull: false,
      },
      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      worker_notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      customer_notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_rated: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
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

    await queryInterface.addIndex('bookings', ['customer_id']);
    await queryInterface.addIndex('bookings', ['worker_id']);
    await queryInterface.addIndex('bookings', ['status']);
    await queryInterface.addIndex('bookings', ['booking_number']);
    await queryInterface.addIndex('bookings', ['scheduled_at']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('bookings');
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS booking_status;`);
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS payment_method;`);
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS payment_status;`);
  },
};
