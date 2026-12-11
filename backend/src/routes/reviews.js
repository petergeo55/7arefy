'use strict';
const router  = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { body } = require('express-validator');
const { Review, Booking, WorkerProfile, sequelize } = require('../../models');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.post('/', [
  body('booking_id').isUUID(),
  body('rating').isInt({ min: 1, max: 5 }),
  validate,
], async (req, res, next) => {
  try {
    const { booking_id, rating, comment } = req.body;
    const booking = await Booking.findByPk(booking_id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.customer_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (booking.status !== 'completed') return res.status(400).json({ success: false, message: 'Booking not completed' });
    if (booking.is_rated) return res.status(409).json({ success: false, message: 'Already reviewed' });

    const review = await Review.create({
      id: uuidv4(), booking_id, customer_id: req.user.id,
      worker_id: booking.worker_id, rating, comment,
    });
    await booking.update({ is_rated: true });

    // Recompute worker average rating
    const [[row]] = await sequelize.query(
      `SELECT AVG(rating)::DECIMAL(3,2) AS avg, COUNT(*) AS cnt
         FROM reviews WHERE worker_id = :wid AND is_visible = true`,
      { replacements: { wid: booking.worker_id }, type: sequelize.QueryTypes.SELECT }
    );
    await WorkerProfile.update(
      { avg_rating: parseFloat(row.avg), total_reviews: parseInt(row.cnt) },
      { where: { user_id: booking.worker_id } }
    );

    res.status(201).json({ success: true, data: { review } });
  } catch (err) { next(err); }
});

router.get('/worker/:workerId', async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { worker_id: req.params.workerId, is_visible: true },
      include: [{ association: 'customer', attributes: ['id','name','name_ar','avatar_url'] }],
      order: [['created_at', 'DESC']], limit: 20,
    });
    res.json({ success: true, data: { reviews } });
  } catch (err) { next(err); }
});

module.exports = router;
