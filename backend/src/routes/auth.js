'use strict';
const router   = require('express').Router();
const { body } = require('express-validator');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { User, WorkerProfile } = require('../../models');

const sign = (user) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const fmt = (u) => ({
  id: u.id, name: u.name, name_ar: u.name_ar, email: u.email,
  phone: u.phone, role: u.role, avatar_url: u.avatar_url,
  is_verified: u.is_verified, city: u.city,
  latitude: u.latitude, longitude: u.longitude,
  preferred_language: u.preferred_language,
});

// POST /api/auth/register
router.post('/register', [
  body('name').trim().notEmpty().isLength({ max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').optional().isIn(['customer', 'worker']),
  validate,
], async (req, res, next) => {
  try {
    const { name, name_ar, email, password, phone, role = 'customer', city = 'Cairo', preferred_language = 'ar' } = req.body;
    if (await User.findOne({ where: { email } })) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const password_hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      id: uuidv4(), name, name_ar: name_ar || name, email,
      password_hash, phone, role: role === 'admin' ? 'customer' : role,
      city, preferred_language,
    });
    if (role === 'worker') {
      await WorkerProfile.create({
        id: uuidv4(), user_id: user.id,
        category_id: req.body.category_id || null,
        certifications: [], portfolio_images: [],
      });
    }
    res.status(201).json({ success: true, data: { user: fmt(user), token: sign(user) } });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
], async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (user.is_banned) return res.status(403).json({ success: false, message: 'Account suspended' });
    if (!user.password_hash) return res.status(400).json({ success: false, message: 'Please login with Google' });
    if (!await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    await user.update({ last_seen: new Date() });
    res.json({ success: true, data: { user: fmt(user), token: sign(user) } });
  } catch (err) { next(err); }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
      include: [{ association: 'workerProfile', include: ['category', 'services'] }],
    });
    res.json({ success: true, data: { user: fmt(user), workerProfile: user.workerProfile } });
  } catch (err) { next(err); }
});

// POST /api/auth/refresh
router.post('/refresh', authenticate, (req, res) => {
  res.json({ success: true, data: { token: sign(req.user) } });
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await User.update({ fcm_token: null, last_seen: new Date() }, { where: { id: req.user.id } });
    res.json({ success: true, message: 'Logged out' });
  } catch (err) { next(err); }
});

// PUT /api/auth/fcm-token
router.put('/fcm-token', authenticate, async (req, res, next) => {
  try {
    await User.update({ fcm_token: req.body.fcm_token }, { where: { id: req.user.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
