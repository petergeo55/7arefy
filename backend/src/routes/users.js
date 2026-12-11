'use strict';
const router   = require('express').Router();
const { body } = require('express-validator');
const bcrypt   = require('bcryptjs');
const { User, Notification } = require('../../models');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] },
      include: [{ association: 'workerProfile', include: ['category','services'] }],
    });
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
});

router.put('/profile', [
  body('name').optional().trim().notEmpty(),
  validate,
], async (req, res, next) => {
  try {
    const allowed = ['name','name_ar','phone','avatar_url','city','address','preferred_language'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    await User.update(updates, { where: { id: req.user.id } });
    res.json({ success: true, message: 'Profile updated' });
  } catch (err) { next(err); }
});

router.put('/location', [
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  validate,
], async (req, res, next) => {
  try {
    const { latitude, longitude, address, city } = req.body;
    const upd = { latitude, longitude };
    if (address) upd.address = address;
    if (city)    upd.city = city;
    await User.update(upd, { where: { id: req.user.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.put('/password', [
  body('current_password').notEmpty(),
  body('new_password').isLength({ min: 8 }),
  validate,
], async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user.password_hash) return res.status(400).json({ success: false, message: 'OAuth account — no password set' });
    if (!await bcrypt.compare(req.body.current_password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Incorrect current password' });
    }
    await user.update({ password_hash: await bcrypt.hash(req.body.new_password, 12) });
    res.json({ success: true, message: 'Password changed' });
  } catch (err) { next(err); }
});

router.get('/notifications', async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const notes = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });
    const unreadCount = await Notification.count({ where: { user_id: req.user.id, is_read: false } });
    res.json({ success: true, data: { notifications: notes, unreadCount } });
  } catch (err) { next(err); }
});

router.patch('/notifications/read-all', async (req, res, next) => {
  try {
    await Notification.update({ is_read: true }, { where: { user_id: req.user.id, is_read: false } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
