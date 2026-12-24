'use strict';
// src/routes/chat.js
const router = require('express').Router();
const { Op }  = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const { Conversation, Message, User } = require('../../models');
const { authenticate } = require('../middleware/auth');
const findOwnConversation = require('../utils/findOwnConversation');

router.use(authenticate);

router.get('/conversations', async (req, res, next) => {
  try {
    const isWorker = req.user.role === 'worker';
    const where = isWorker ? { worker_id: req.user.id } : { customer_id: req.user.id };
    const convs = await Conversation.findAll({
      where: { ...where, is_active: true },
      order: [['last_message_at', 'DESC']],
    });
    const result = await Promise.all(convs.map(async (c) => {
      const otherId = req.user.id === c.customer_id ? c.worker_id : c.customer_id;
      const other   = await User.findByPk(otherId, { attributes: ['id','name','name_ar','avatar_url','last_seen'] });
      const unread  = await Message.count({
        where: { conversation_id: c.id, is_read: false, sender_id: { [Op.ne]: req.user.id } },
      });
      return { ...c.toJSON(), otherUser: other, unread_count: unread };
    }));
    res.json({ success: true, data: { conversations: result } });
  } catch (err) { next(err); }
});

router.post('/conversations', async (req, res, next) => {
  try {
    const { other_user_id, booking_id } = req.body;
    const isCustomer = req.user.role !== 'worker';
    const [conv, created] = await Conversation.findOrCreate({
      where: {
        customer_id: isCustomer ? req.user.id : other_user_id,
        worker_id:   isCustomer ? other_user_id : req.user.id,
      },
      defaults: { id: uuidv4(), booking_id: booking_id || null },
    });
    res.json({ success: true, data: { conversation: conv, isNew: created } });
  } catch (err) { next(err); }
});

router.get('/conversations/:id/messages', async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    if (!await findOwnConversation(req.params.id, req.user.id)) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    const msgs = await Message.findAll({
      where: { conversation_id: req.params.id },
      include: [{ association: 'sender', attributes: ['id','name','avatar_url'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });
    await Message.update(
      { is_read: true },
      { where: { conversation_id: req.params.id, sender_id: { [Op.ne]: req.user.id }, is_read: false } }
    );
    res.json({ success: true, data: { messages: msgs.reverse() } });
  } catch (err) { next(err); }
});

module.exports = router;
