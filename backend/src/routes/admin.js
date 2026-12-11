'use strict';
const router = require('express').Router();
const { Op }  = require('sequelize');
const { sequelize, User, WorkerProfile, Booking, Review, Category } = require('../../models');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [total, workers, customers, bookingsTotal, bookingsDone, revenue, activeWorkers] =
      await Promise.all([
        User.count({ where: { is_banned: false } }),
        User.count({ where: { role: 'worker', is_banned: false } }),
        User.count({ where: { role: 'customer', is_banned: false } }),
        Booking.count(),
        Booking.count({ where: { status: 'completed' } }),
        Booking.sum('final_price', { where: { status: 'completed', payment_status: 'paid' } }),
        WorkerProfile.count({ where: { is_available: true } }),
      ]);
    res.json({ success: true, data: {
      users: { total, workers, customers },
      bookings: { total: bookingsTotal, completed: bookingsDone },
      revenue: { total: revenue || 0 },
      workers: { active: activeWorkers },
    }});
  } catch (err) { next(err); }
});

router.get('/users', async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (role)   where.role = role;
    if (search) where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
    ];
    const { count, rows } = await User.findAndCountAll({
      where, attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] },
      include: [{ association: 'workerProfile', required: false, include: ['category'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit),
    });
    res.json({ success: true, data: { users: rows, pagination: { total: count, page: +page, limit: +limit } } });
  } catch (err) { next(err); }
});

router.patch('/users/:id/ban', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot ban admin' });
    await user.update({ is_banned: !user.is_banned });
    res.json({ success: true, data: { is_banned: user.is_banned } });
  } catch (err) { next(err); }
});

router.patch('/workers/:id/verify', async (req, res, next) => {
  try {
    const profile = await WorkerProfile.findOne({ where: { user_id: req.params.id } });
    if (!profile) return res.status(404).json({ success: false, message: 'Worker not found' });
    await profile.update({ is_verified: true });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.get('/top-workers', async (_req, res, next) => {
  try {
    const profiles = await WorkerProfile.findAll({
      include: [
        { association: 'user', attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] } },
        { association: 'category' },
      ],
      order: [['visibility_score','DESC'],['avg_rating','DESC']],
      limit: 10,
    });
    res.json({ success: true, data: { workers: profiles } });
  } catch (err) { next(err); }
});

router.get('/bookings', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    const { count, rows } = await Booking.findAndCountAll({
      where,
      include: [
        { association: 'customer', attributes: ['id','name','email'] },
        { association: 'worker',   attributes: ['id','name','email'] },
        { association: 'service',  attributes: ['id','name','price'] },
      ],
      order: [['created_at','DESC']],
      limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit),
    });
    res.json({ success: true, data: { bookings: rows, pagination: { total: count } } });
  } catch (err) { next(err); }
});

router.get('/reviews', async (_req, res, next) => {
  try {
    const reviews = await Review.findAll({
      include: [
        { association: 'customer', attributes: ['id','name'] },
        { association: 'worker',   attributes: ['id','name'] },
      ],
      order: [['created_at','DESC']], limit: 50,
    });
    res.json({ success: true, data: { reviews } });
  } catch (err) { next(err); }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    await Review.update({ is_visible: false }, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
