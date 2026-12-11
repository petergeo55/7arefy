'use strict';
// src/routes/workers.js
const router = require('express').Router();
const { Op }  = require('sequelize');
const { User, WorkerProfile, WorkerService, Review, Category } = require('../../models');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

// Prevent non-UUID strings (e.g. integer "1") from crashing PostgreSQL UUID columns
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUUID = (v) => v && UUID_RE.test(v);

function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 10) / 10;
}

function aiScore({ rating, distance, responseTime, jobs, available, top }) {
  const r = (parseFloat(rating) / 5) * 100 * 0.40;
  const d = distance != null ? Math.max(0, 100 - (distance / 20) * 100) * 0.25 : 50 * 0.25;
  const t = Math.max(0, 100 - (responseTime / 120) * 100) * 0.20;
  const j = Math.min(100, (Math.log10((jobs || 0) + 1) / Math.log10(201)) * 100) * 0.10;
  const b = ((available ? 60 : 0) + (top ? 40 : 0)) * 0.05;
  return Math.round((r + d + t + j + b) * 10) / 10;
}

// GET /api/workers
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category_id, lat, lng, radius = 20, min_rating = 0,
            sort = 'ai_score', search, page = 1, limit = 20 } = req.query;

    const profileWhere = {};
    if (isValidUUID(category_id)) profileWhere.category_id = category_id;
    if (parseFloat(min_rating) > 0) profileWhere.avg_rating = { [Op.gte]: parseFloat(min_rating) };

    const userWhere = { role: 'worker', is_active: true, is_banned: false };
    if (search) userWhere[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { name_ar: { [Op.iLike]: `%${search}%` } },
    ];

    const all = await User.findAll({
      where: userWhere,
      include: [{
        association: 'workerProfile', where: profileWhere, required: true,
        include: [{ association: 'category' }, { association: 'services', where: { is_active: true }, required: false }],
      }],
      attributes: { exclude: ['password_hash', 'firebase_uid', 'fcm_token'] },
    });

    let processed = all.map(w => {
      const dist = (lat && lng && w.latitude && w.longitude)
        ? calcDistance(+lat, +lng, +w.latitude, +w.longitude) : null;
      const p = w.workerProfile;
      return {
        ...w.toJSON(),
        distance: dist,
        aiScore: aiScore({ rating: p?.avg_rating, distance: dist, responseTime: p?.response_time_minutes,
                           jobs: p?.completed_jobs, available: p?.is_available, top: p?.is_top_worker }),
      };
    });

    if (lat && lng) processed = processed.filter(w => w.distance == null || w.distance <= +radius);

    processed.sort((a, b) => {
      if (sort === 'distance') return (a.distance ?? 999) - (b.distance ?? 999);
      if (sort === 'rating')   return (b.workerProfile?.avg_rating ?? 0) - (a.workerProfile?.avg_rating ?? 0);
      return b.aiScore - a.aiScore;
    });

    const total = processed.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    res.json({ success: true, data: { workers: processed.slice(offset, offset + +limit),
      pagination: { total, page: +page, limit: +limit, pages: Math.ceil(total / +limit) } } });
  } catch (err) { next(err); }
});

// GET /api/workers/recommended
router.get('/recommended', optionalAuth, async (req, res, next) => {
  try {
    const { lat, lng, category_id } = req.query;
    const profileWhere = { is_available: true };
    if (isValidUUID(category_id)) profileWhere.category_id = category_id;
    const all = await User.findAll({
      where: { role: 'worker', is_active: true, is_banned: false },
      include: [{ association: 'workerProfile', where: profileWhere, required: true, include: ['category'] }],
      attributes: { exclude: ['password_hash', 'firebase_uid', 'fcm_token'] },
    });
    const scored = all.map(w => {
      const dist = (lat && lng && w.latitude && w.longitude)
        ? calcDistance(+lat, +lng, +w.latitude, +w.longitude) : null;
      const p = w.workerProfile;
      return { ...w.toJSON(), distance: dist,
        aiScore: aiScore({ rating: p?.avg_rating, distance: dist, responseTime: p?.response_time_minutes,
                           jobs: p?.completed_jobs, available: true, top: p?.is_top_worker }) };
    }).sort((a, b) => b.aiScore - a.aiScore).slice(0, 3);
    res.json({ success: true, data: { workers: scored } });
  } catch (err) { next(err); }
});

// GET /api/workers/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const worker = await User.findOne({
      where: { id: req.params.id, role: 'worker', is_active: true },
      include: [{ association: 'workerProfile', include: ['category', 'services'] }],
      attributes: { exclude: ['password_hash', 'firebase_uid', 'fcm_token'] },
    });
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    const reviews = await Review.findAll({
      where: { worker_id: req.params.id, is_visible: true },
      include: [{ association: 'customer', attributes: ['id', 'name', 'avatar_url'] }],
      order: [['created_at', 'DESC']], limit: 10,
    });
    res.json({ success: true, data: { worker: worker.toJSON(), reviews } });
  } catch (err) { next(err); }
});

// PUT /api/workers/profile
router.put('/profile', authenticate, authorize('worker'), async (req, res, next) => {
  try {
    const profile = await WorkerProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    const allowed = ['bio','bio_ar','years_experience','hourly_rate','is_available','service_radius_km','category_id'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    await profile.update(updates);
    res.json({ success: true, data: { profile } });
  } catch (err) { next(err); }
});

// POST /api/workers/availability
router.post('/availability', authenticate, authorize('worker'), async (req, res, next) => {
  try {
    const profile = await WorkerProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    await profile.update({ is_available: !profile.is_available });
    res.json({ success: true, data: { is_available: profile.is_available } });
  } catch (err) { next(err); }
});

module.exports = router;
