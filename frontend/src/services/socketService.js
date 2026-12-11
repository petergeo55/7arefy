// src/services/socketService.js
import { io } from 'socket.io-client';
import { addMessage, setTyping, markConversationRead } from '../store/slices/chatSlice';
import { updateBookingInList } from '../store/slices/bookingsSlice';
import { addNotification } from '../store/slices/appSlice';
import { API_BASE_URL } from './api';

let storeRef;
const getStore = () => {
  if (!storeRef) storeRef = require('../store').store;
  return storeRef;
};

// Derive socket URL from api.js so both always point to the same server
// API_BASE_URL = 'http://192.168.1.11:5000/api'  →  SOCKET_URL = 'http://192.168.1.11:5000'
const SOCKET_URL = __DEV__
  ? API_BASE_URL.replace(/\/api$/, '')
  : 'https://api.7arefy.com';

class SocketService {
  socket = null;
  isConnected = false;

  connect(token) {
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    this.socket.on('connect', () => {
      this.isConnected = true;
      console.log('[Socket] Connected:', this.socket.id);
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
    });

    // ─── Chat events ──────────────────────────────────────────────
    this.socket.on('new_message', (message) => {
      getStore().dispatch(addMessage({
        conversationId: message.conversationId,
        message,
      }));
    });

    this.socket.on('user_typing', ({ userId, conversationId }) => {
      getStore().dispatch(setTyping({ conversationId, userId, isTyping: true }));
    });

    this.socket.on('user_stopped_typing', ({ userId, conversationId }) => {
      getStore().dispatch(setTyping({ conversationId, userId, isTyping: false }));
    });

    this.socket.on('messages_read', ({ conversationId }) => {
      getStore().dispatch(markConversationRead(conversationId));
    });

    // ─── Booking events ───────────────────────────────────────────
    this.socket.on('booking_updated', ({ bookingId, status }) => {
      getStore().dispatch(updateBookingInList({ id: bookingId, status }));
    });

    // ─── Notification events ──────────────────────────────────────
    this.socket.on('notification', (notification) => {
      getStore().dispatch(addNotification(notification));
    });

    this.socket.on('push_notification', (notification) => {
      getStore().dispatch(addNotification(notification));
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  joinConversation(conversationId) {
    this.socket?.emit('join_conversation', { conversationId });
  }

  sendMessage({ conversationId, message, receiverId }) {
    if (!this.socket?.connected) {
      console.warn('[Socket] Not connected, cannot send message');
      return false;
    }
    this.socket.emit('send_message', { conversationId, message, receiverId });
    return true;
  }

  startTyping(conversationId) {
    this.socket?.emit('typing_start', { conversationId });
  }

  stopTyping(conversationId) {
    this.socket?.emit('typing_stop', { conversationId });
  }

  markRead(conversationId) {
    this.socket?.emit('mark_read', { conversationId });
  }

  // Worker sends location update during booking
  sendLocation({ bookingId, customerId, latitude, longitude }) {
    this.socket?.emit('worker_location', { bookingId, customerId, latitude, longitude });
  }

  // Worker updates booking status
  broadcastBookingStatus({ bookingId, status, customerId }) {
    this.socket?.emit('booking_status_update', { bookingId, status, customerId });
  }

  on(event, callback) {
    this.socket?.on(event, callback);
  }

  off(event, callback) {
    this.socket?.off(event, callback);
  }
}

export const socketService = new SocketService();
