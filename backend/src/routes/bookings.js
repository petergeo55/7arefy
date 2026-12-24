'use strict';
const router  = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { body } = require('express-validator');
const { Booking, User, WorkerProfile, WorkerService } = require('../../models');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

// POST /api/bookings
router.post('/', [
  body('worker_id').isUUID(),
  body('scheduled_at').isISO8601(),
  body('address').notEmpty(),
  validate,
], async (req, res, next) => {
  try {
    const { worker_id, worker_service_id, scheduled_at, address,
            latitude, longitude, description, payment_method = 'cash' } = req.body;

    const worker = await User.findOne({
      where: { id: worker_id, role: 'worker', is_active: true, is_banned: false },
    });
    if (!worker) return res.status(400).json({ success: false, message: 'Worker not found' });

    let estimated_price = null;
    if (worker_service_id) {
      const svc = await WorkerService.findByPk(worker_service_id);
      if (svc) estimated_price = parseFloat(svc.price);
    }

    const count = await Booking.count();
    const booking_number = `7A-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

    const booking = await Booking.create({
      id: uuidv4(), booking_number,
      customer_id: req.user.id, worker_id,
      worker_service_id: worker_service_id || null,
      scheduled_at: new Date(scheduled_at),
      address, latitude, longitude, description,
      estimated_price, platform_fee: 15, payment_method,
    });
    res.status(201).json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});

// GET /api/bookings
router.get('/', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = {};
    if (req.user.role === 'customer') where.customer_id = req.user.id;
    else if (req.user.role === 'worker') where.worker_id = req.user.id;
    if (status) where.status = status;

    const { count, rows } = await Booking.findAndCountAll({
      where,
      include: [
        { association: 'customer', attributes: ['id','name','name_ar','phone','avatar_url'] },
        { association: 'worker',   attributes: ['id','name','name_ar','phone','avatar_url'] },
        { association: 'service',  attributes: ['id','name','name_ar','price','price_type'] },
        { association: 'review' },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });
    res.json({ success: true, data: { bookings: rows,
      pagination: { total: count, page: +page, limit: +limit } } });
  } catch (err) { next(err); }
});

// GET /api/bookings/:id
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { association: 'customer', attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] } },
        { association: 'worker',   attributes: { exclude: ['password_hash','firebase_uid','fcm_token'] } },
        { association: 'service' },
        { association: 'review' },
      ],
    });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.customer_id !== req.user.id && booking.worker_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', [
  body('status').isIn(['accepted','rejected','in_progress','completed','cancelled']),
  body('final_price').optional().isFloat({ min: 0 }),
  validate,
], async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const transitions = {
      pending:     ['accepted','rejected','cancelled'],
      accepted:    ['in_progress','cancelled'],
      in_progress: ['completed'],
      completed: [], rejected: [], cancelled: [],
    };
    const { status, cancellation_reason, final_price } = req.body;

    // The worker (or an admin) moves the job forward; the customer can only cancel.
    const isCustomer = booking.customer_id === req.user.id;
    const isWorker   = booking.worker_id === req.user.id;
    if (!isWorker && req.user.role !== 'admin' && !(isCustomer && status === 'cancelled')) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!transitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from '${booking.status}' to '${status}'`,
      });
    }
    const updates = { status };
    if (cancellation_reason) updates.cancellation_reason = cancellation_reason;
    if (status === 'in_progress') updates.started_at = new Date();
    if (status === 'completed') {
      updates.completed_at = new Date();
      if (final_price) updates.final_price = final_price;
      // Increment worker completed_jobs
      await WorkerProfile.increment('completed_jobs', { where: { user_id: booking.worker_id } });
    }
    await booking.update(updates);
    res.json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});

module.exports = router;
