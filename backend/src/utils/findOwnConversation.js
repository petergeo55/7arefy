'use strict';
const { Op } = require('sequelize');
const { Conversation } = require('../../models');

// The conversation, only if this user is its customer or its worker.
module.exports = (conversationId, userId) => Conversation.findOne({
  where: { id: conversationId, [Op.or]: [{ customer_id: userId }, { worker_id: userId }] },
});
