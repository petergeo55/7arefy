'use strict';
// src/config/socket.js

const { Server }  = require('socket.io');
const jwt         = require('jsonwebtoken');
const findOwnConversation = require('../utils/findOwnConversation');

let io;
// userId -> Set<socketId>
const online = new Map();

function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:19006',
        'exp://localhost:19000',
      ],
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // Auth middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication token required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId   = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;

    // Track online
    if (!online.has(uid)) online.set(uid, new Set());
    online.get(uid).add(socket.id);
    socket.broadcast.emit('user_online', { userId: uid });

    socket.join(`user_${uid}`);

    // ── Chat ──────────────────────────────────────────────────────
    socket.on('join_conversation', async ({ conversationId }) => {
      try {
        if (await findOwnConversation(conversationId, uid)) socket.join(`conversation_${conversationId}`);
      } catch { /* malformed id: not joined */ }
    });
    const joined = (conversationId) => socket.rooms.has(`conversation_${conversationId}`);

    socket.on('send_message', async ({ conversationId, message }) => {
      try {
        if (!await findOwnConversation(conversationId, uid)) throw new Error('Not a participant');
        const { Message, Conversation } = require('../../models');
        const msg = await Message.create({
          id:              require('uuid').v4(),
          conversation_id: conversationId,
          sender_id:       uid,
          content:         message,
          message_type:    'text',
          is_read:         false,
          metadata:        {},
        });
        await Conversation.update(
          { last_message: message, last_message_at: new Date() },
          { where: { id: conversationId } }
        );
        io.to(`conversation_${conversationId}`).emit('new_message', {
          id:             msg.id,
          conversationId,
          senderId:       uid,
          content:        message,
          createdAt:      msg.created_at,
        });
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing_start', ({ conversationId }) => {
      if (!joined(conversationId)) return;
      socket.to(`conversation_${conversationId}`).emit('user_typing', { userId: uid, conversationId });
    });
    socket.on('typing_stop', ({ conversationId }) => {
      if (!joined(conversationId)) return;
      socket.to(`conversation_${conversationId}`).emit('user_stopped_typing', { userId: uid, conversationId });
    });
    socket.on('mark_read', async ({ conversationId }) => {
      try {
        if (!await findOwnConversation(conversationId, uid)) return;
        const { Message } = require('../../models');
        await Message.update(
          { is_read: true },
          { where: { conversation_id: conversationId, sender_id: { [require('sequelize').Op.ne]: uid }, is_read: false } }
        );
        socket.to(`conversation_${conversationId}`).emit('messages_read', { conversationId, readBy: uid });
      } catch { /* ignore */ }
    });

    // ── Booking events ────────────────────────────────────────────
    // Only the booking's worker can notify, and the status sent is the one stored in the database.
    socket.on('booking_status_update', async ({ bookingId }) => {
      try {
        const { Booking } = require('../../models');
        const booking = await Booking.findOne({ where: { id: bookingId, worker_id: uid } });
        if (booking) io.to(`user_${booking.customer_id}`).emit('booking_updated', { bookingId, status: booking.status });
      } catch { /* malformed id: ignored */ }
    });

    // ── Disconnect ────────────────────────────────────────────────
    socket.on('disconnect', () => {
      if (online.has(uid)) {
        online.get(uid).delete(socket.id);
        if (online.get(uid).size === 0) {
          online.delete(uid);
          socket.broadcast.emit('user_offline', { userId: uid });
        }
      }
    });
  });

  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialised yet');
  return io;
}

function isOnline(userId) {
  return online.has(userId) && online.get(userId).size > 0;
}

module.exports = { initializeSocket, getIO, isOnline };
