'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('worker_profiles', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      category_id: {
        type: Sequelize.UUID,
        allowNull: true,           // nullable so worker can register before picking a category
        references: { model: 'categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      bio: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      bio_ar: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      years_experience: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      hourly_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      is_available: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      avg_rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0,
        allowNull: false,
      },
      total_reviews: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      completed_jobs: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      response_time_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 30,
        allowNull: false,
      },
      service_radius_km: {
        type: Sequelize.INTEGER,
        defaultValue: 20,
        allowNull: false,
      },
      is_top_worker: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      visibility_score: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0,
        allowNull: false,
      },
      certifications: {
        type: Sequelize.JSONB,
        defaultValue: [],
        allowNull: false,
      },
      portfolio_images: {
        type: Sequelize.JSONB,
        defaultValue: [],
        allowNull: false,
      },
      national_id: {
        type: Sequelize.STRING(14),
        allowNull: true,
      },
      national_id_verified: {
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

    await queryInterface.addIndex('worker_profiles', ['user_id']);
    await queryInterface.addIndex('worker_profiles', ['category_id']);
    await queryInterface.addIndex('worker_profiles', ['is_available']);
    await queryInterface.addIndex('worker_profiles', ['visibility_score']);
    await queryInterface.addIndex('worker_profiles', ['is_top_worker']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('worker_profiles');
  },
};
