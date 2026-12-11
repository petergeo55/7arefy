'use strict';
// models/index.js
// Single source of truth for all Sequelize models.
// Rules enforced here:
//   - Every model has:  tableName: 'lowercase_name'  +  freezeTableName: true
//   - underscored: true  →  JS camelCase props map to snake_case columns
//   - timestamps: true   →  created_at / updated_at managed by Sequelize

require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// ─── Connection ───────────────────────────────────────────────────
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
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: {
      timestamps:     true,
      underscored:    true,   // created_at / updated_at
      freezeTableName: true,  // never pluralise or change case
    },
  }
);

// ─── Shared model options ─────────────────────────────────────────
const BASE = {
  timestamps:     true,
  underscored:    true,
  freezeTableName: true,
};

// ─────────────────────────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────────────────────────
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  firebase_uid: {
    type: DataTypes.STRING(128),
    unique: true,
    allowNull: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  name_ar: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM('customer', 'worker', 'admin'),
    defaultValue: 'customer',
    allowNull: false,
  },
  avatar_url:          { type: DataTypes.TEXT,        allowNull: true },
  is_active:           { type: DataTypes.BOOLEAN,     defaultValue: true,  allowNull: false },
  is_verified:         { type: DataTypes.BOOLEAN,     defaultValue: false, allowNull: false },
  is_banned:           { type: DataTypes.BOOLEAN,     defaultValue: false, allowNull: false },
  preferred_language:  { type: DataTypes.ENUM('ar', 'en'), defaultValue: 'ar', allowNull: false },
  fcm_token:           { type: DataTypes.TEXT,        allowNull: true },
  last_seen:           { type: DataTypes.DATE,        allowNull: true },
  latitude:            { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude:           { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  address:             { type: DataTypes.TEXT,        allowNull: true },
  city:                { type: DataTypes.STRING(100), allowNull: true, defaultValue: 'Cairo' },
}, { ...BASE, tableName: 'users' });

// ─────────────────────────────────────────────────────────────────
// CATEGORY
// ─────────────────────────────────────────────────────────────────
const Category = sequelize.define('Category', {
  id:             { type: DataTypes.UUID,    defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:           { type: DataTypes.STRING(100), allowNull: false },
  name_ar:        { type: DataTypes.STRING(100), allowNull: false },
  icon:           { type: DataTypes.STRING(50),  allowNull: false },
  description:    { type: DataTypes.TEXT,    allowNull: true },
  description_ar: { type: DataTypes.TEXT,    allowNull: true },
  is_active:      { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
  sort_order:     { type: DataTypes.INTEGER, defaultValue: 0,    allowNull: false },
}, { ...BASE, tableName: 'categories' });

// ─────────────────────────────────────────────────────────────────
// WORKER PROFILE
// ─────────────────────────────────────────────────────────────────
const WorkerProfile = sequelize.define('WorkerProfile', {
  id:                    { type: DataTypes.UUID,            defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id:               { type: DataTypes.UUID,            allowNull: false, unique: true },
  category_id:           { type: DataTypes.UUID,            allowNull: true },
  bio:                   { type: DataTypes.TEXT,            allowNull: true },
  bio_ar:                { type: DataTypes.TEXT,            allowNull: true },
  years_experience:      { type: DataTypes.INTEGER,         defaultValue: 0,    allowNull: false },
  hourly_rate:           { type: DataTypes.DECIMAL(10, 2),  allowNull: true },
  is_available:          { type: DataTypes.BOOLEAN,         defaultValue: true,  allowNull: false },
  is_verified:           { type: DataTypes.BOOLEAN,         defaultValue: false, allowNull: false },
  avg_rating:            { type: DataTypes.DECIMAL(3, 2),   defaultValue: 0,    allowNull: false },
  total_reviews:         { type: DataTypes.INTEGER,         defaultValue: 0,    allowNull: false },
  completed_jobs:        { type: DataTypes.INTEGER,         defaultValue: 0,    allowNull: false },
  response_time_minutes: { type: DataTypes.INTEGER,         defaultValue: 30,   allowNull: false },
  service_radius_km:     { type: DataTypes.INTEGER,         defaultValue: 20,   allowNull: false },
  is_top_worker:         { type: DataTypes.BOOLEAN,         defaultValue: false, allowNull: false },
  visibility_score:      { type: DataTypes.DECIMAL(5, 2),   defaultValue: 0,    allowNull: false },
  certifications:        { type: DataTypes.JSONB,           defaultValue: [],   allowNull: false },
  portfolio_images:      { type: DataTypes.JSONB,           defaultValue: [],   allowNull: false },
  national_id:           { type: DataTypes.STRING(14),      allowNull: true },
  national_id_verified:  { type: DataTypes.BOOLEAN,         defaultValue: false, allowNull: false },
}, { ...BASE, tableName: 'worker_profiles' });

// ─────────────────────────────────────────────────────────────────
// WORKER SERVICE
// ─────────────────────────────────────────────────────────────────
const WorkerService = sequelize.define('WorkerService', {
  id:               { type: DataTypes.UUID,           defaultValue: DataTypes.UUIDV4, primaryKey: true },
  worker_profile_id:{ type: DataTypes.UUID,           allowNull: false },
  name:             { type: DataTypes.STRING(200),    allowNull: false },
  name_ar:          { type: DataTypes.STRING(200),    allowNull: false },
  description:      { type: DataTypes.TEXT,           allowNull: true },
  price:            { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  price_type:       { type: DataTypes.ENUM('hourly', 'fixed', 'negotiable'), defaultValue: 'hourly', allowNull: false },
  estimated_hours:  { type: DataTypes.DECIMAL(4, 1),  allowNull: true },
  is_active:        { type: DataTypes.BOOLEAN,        defaultValue: true, allowNull: false },
}, { ...BASE, tableName: 'worker_services' });

// ─────────────────────────────────────────────────────────────────
// BOOKING
// ─────────────────────────────────────────────────────────────────
const Booking = sequelize.define('Booking', {
  id:                  { type: DataTypes.UUID,           defaultValue: DataTypes.UUIDV4, primaryKey: true },
  booking_number:      { type: DataTypes.STRING(20),     allowNull: false, unique: true },
  customer_id:         { type: DataTypes.UUID,           allowNull: false },
  worker_id:           { type: DataTypes.UUID,           allowNull: false },
  worker_service_id:   { type: DataTypes.UUID,           allowNull: true },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'),
    defaultValue: 'pending',
    allowNull: false,
  },
  scheduled_at:        { type: DataTypes.DATE,           allowNull: false },
  started_at:          { type: DataTypes.DATE,           allowNull: true },
  completed_at:        { type: DataTypes.DATE,           allowNull: true },
  address:             { type: DataTypes.TEXT,           allowNull: false },
  latitude:            { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude:           { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  description:         { type: DataTypes.TEXT,           allowNull: true },
  estimated_price:     { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  final_price:         { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  platform_fee:        { type: DataTypes.DECIMAL(10, 2), defaultValue: 15, allowNull: false },
  payment_method:      { type: DataTypes.ENUM('cash', 'online', 'wallet'), defaultValue: 'cash', allowNull: false },
  payment_status:      { type: DataTypes.ENUM('pending', 'paid', 'refunded'), defaultValue: 'pending', allowNull: false },
  cancellation_reason: { type: DataTypes.TEXT,           allowNull: true },
  worker_notes:        { type: DataTypes.TEXT,           allowNull: true },
  customer_notes:      { type: DataTypes.TEXT,           allowNull: true },
  is_rated:            { type: DataTypes.BOOLEAN,        defaultValue: false, allowNull: false },
}, { ...BASE, tableName: 'bookings' });

// ─────────────────────────────────────────────────────────────────
// REVIEW
// ─────────────────────────────────────────────────────────────────
const Review = sequelize.define('Review', {
  id:          { type: DataTypes.UUID,    defaultValue: DataTypes.UUIDV4, primaryKey: true },
  booking_id:  { type: DataTypes.UUID,   allowNull: false, unique: true },
  customer_id: { type: DataTypes.UUID,   allowNull: false },
  worker_id:   { type: DataTypes.UUID,   allowNull: false },
  rating: {
    type: DataTypes.SMALLINT,
    allowNull: false,
    validate: { min: 1, max: 5 },
  },
  comment:    { type: DataTypes.TEXT,    allowNull: true },
  is_visible: { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
}, { ...BASE, tableName: 'reviews' });

// ─────────────────────────────────────────────────────────────────
// CONVERSATION
// ─────────────────────────────────────────────────────────────────
const Conversation = sequelize.define('Conversation', {
  id:              { type: DataTypes.UUID,    defaultValue: DataTypes.UUIDV4, primaryKey: true },
  customer_id:     { type: DataTypes.UUID,   allowNull: false },
  worker_id:       { type: DataTypes.UUID,   allowNull: false },
  booking_id:      { type: DataTypes.UUID,   allowNull: true },
  last_message:    { type: DataTypes.TEXT,   allowNull: true },
  last_message_at: { type: DataTypes.DATE,   allowNull: true },
  is_active:       { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
}, {
  ...BASE,
  tableName: 'conversations',
  indexes: [
    { unique: true, fields: ['customer_id', 'worker_id'], name: 'conversations_customer_worker_unique' },
  ],
});

// ─────────────────────────────────────────────────────────────────
// MESSAGE
// ─────────────────────────────────────────────────────────────────
const Message = sequelize.define('Message', {
  id:              { type: DataTypes.UUID,    defaultValue: DataTypes.UUIDV4, primaryKey: true },
  conversation_id: { type: DataTypes.UUID,   allowNull: false },
  sender_id:       { type: DataTypes.UUID,   allowNull: false },
  content:         { type: DataTypes.TEXT,   allowNull: false },
  message_type: {
    type: DataTypes.ENUM('text', 'image', 'location', 'system'),
    defaultValue: 'text',
    allowNull: false,
  },
  is_read:  { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
  metadata: { type: DataTypes.JSONB,   defaultValue: {},    allowNull: false },
}, { ...BASE, tableName: 'messages' });

// ─────────────────────────────────────────────────────────────────
// NOTIFICATION
// ─────────────────────────────────────────────────────────────────
const Notification = sequelize.define('Notification', {
  id:       { type: DataTypes.UUID,        defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id:  { type: DataTypes.UUID,        allowNull: false },
  title:    { type: DataTypes.STRING(200), allowNull: false },
  title_ar: { type: DataTypes.STRING(200), allowNull: true },
  body:     { type: DataTypes.TEXT,        allowNull: false },
  body_ar:  { type: DataTypes.TEXT,        allowNull: true },
  type: {
    type: DataTypes.ENUM('booking', 'message', 'review', 'system', 'payment'),
    allowNull: false,
  },
  data:    { type: DataTypes.JSONB,    defaultValue: {},    allowNull: false },
  is_read: { type: DataTypes.BOOLEAN,  defaultValue: false, allowNull: false },
}, { ...BASE, tableName: 'notifications' });

// ─────────────────────────────────────────────────────────────────
// ASSOCIATIONS
// ─────────────────────────────────────────────────────────────────
// User ↔ WorkerProfile
User.hasOne(WorkerProfile,  { foreignKey: 'user_id',      as: 'workerProfile' });
WorkerProfile.belongsTo(User, { foreignKey: 'user_id',    as: 'user' });

// Category ↔ WorkerProfile
Category.hasMany(WorkerProfile,  { foreignKey: 'category_id', as: 'workers' });
WorkerProfile.belongsTo(Category,  { foreignKey: 'category_id', as: 'category' });

// WorkerProfile ↔ WorkerService
WorkerProfile.hasMany(WorkerService, { foreignKey: 'worker_profile_id', as: 'services' });
WorkerService.belongsTo(WorkerProfile, { foreignKey: 'worker_profile_id', as: 'workerProfile' });

// User ↔ Booking (as customer and as worker)
User.hasMany(Booking, { foreignKey: 'customer_id', as: 'customerBookings' });
User.hasMany(Booking, { foreignKey: 'worker_id',   as: 'workerBookings' });
Booking.belongsTo(User,          { foreignKey: 'customer_id', as: 'customer' });
Booking.belongsTo(User,          { foreignKey: 'worker_id',   as: 'worker' });
Booking.belongsTo(WorkerService, { foreignKey: 'worker_service_id', as: 'service' });

// Booking ↔ Review
Booking.hasOne(Review, { foreignKey: 'booking_id', as: 'review' });
Review.belongsTo(Booking, { foreignKey: 'booking_id' });
Review.belongsTo(User,    { foreignKey: 'customer_id', as: 'customer' });
Review.belongsTo(User,    { foreignKey: 'worker_id',   as: 'worker' });

// Conversation ↔ Message
Conversation.hasMany(Message, { foreignKey: 'conversation_id', as: 'messages' });
Message.belongsTo(Conversation, { foreignKey: 'conversation_id' });
Message.belongsTo(User,         { foreignKey: 'sender_id',        as: 'sender' });

// User ↔ Notification
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ─────────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────────
module.exports = {
  sequelize,
  Sequelize,
  User,
  Category,
  WorkerProfile,
  WorkerService,
  Booking,
  Review,
  Conversation,
  Message,
  Notification,
};
