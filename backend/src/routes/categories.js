'use strict';
const router = require('express').Router();
const { Category, WorkerProfile } = require('../../models');

router.get('/', async (_req, res, next) => {
  try {
    const cats = await Category.findAll({ where: { is_active: true }, order: [['sort_order', 'ASC']] });
    res.json({ success: true, data: { categories: cats } });
  } catch (err) { next(err); }
});

router.get('/:id/workers', async (req, res, next) => {
  try {
    const profiles = await WorkerProfile.findAll({
      where: { category_id: req.params.id, is_available: true },
      include: [
        { association: 'user', attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] } },
        { association: 'category' },
      ],
      order: [['visibility_score', 'DESC']], limit: 20,
    });
    res.json({ success: true, data: { workers: profiles } });
  } catch (err) { next(err); }
});

module.exports = router;
