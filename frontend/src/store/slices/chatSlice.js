// src/store/slices/chatSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../../services/api';

export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiService.get('/chat/conversations');
      return res.data.data.conversations;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ conversationId, page = 1 }, { rejectWithValue }) => {
    try {
      const res = await apiService.get(`/chat/conversations/${conversationId}/messages`, { params: { page } });
      return { conversationId, messages: res.data.data.messages };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const startConversation = createAsyncThunk(
  'chat/startConversation',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/chat/conversations', data);
      return res.data.data.conversation;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    messages: {},       // { [conversationId]: Message[] }
    activeConversation: null,
    typingUsers: {},    // { [conversationId]: Set<userId> }
    loading: false,
    messagesLoading: false,
    totalUnread: 0,
  },
  reducers: {
    setActiveConversation: (state, action) => { state.activeConversation = action.payload; },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      // Avoid duplicates
      const exists = state.messages[conversationId].some(m => m.id === message.id);
      if (!exists) state.messages[conversationId].push(message);
      // Update conversation last message
      const conv = state.conversations.find(c => c.id === conversationId);
      if (conv) { conv.last_message = message.content; conv.last_message_at = message.createdAt; }
    },
    setTyping: (state, action) => {
      const { conversationId, userId, isTyping } = action.payload;
      if (!state.typingUsers[conversationId]) state.typingUsers[conversationId] = [];
      if (isTyping) {
        if (!state.typingUsers[conversationId].includes(userId)) {
          state.typingUsers[conversationId].push(userId);
        }
      } else {
        state.typingUsers[conversationId] = state.typingUsers[conversationId].filter(u => u !== userId);
      }
    },
    markConversationRead: (state, action) => {
      const conv = state.conversations.find(c => c.id === action.payload);
      if (conv) conv.unread_count = 0;
    },
    updateTotalUnread: (state) => {
      state.totalUnread = state.conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (s) => { s.loading = true; })
      .addCase(fetchConversations.fulfilled, (s, a) => {
        s.loading = false;
        s.conversations = a.payload;
        s.totalUnread = a.payload.reduce((sum, c) => sum + (c.unread_count || 0), 0);
      })
      .addCase(fetchConversations.rejected, (s) => { s.loading = false; });

    builder
      .addCase(fetchMessages.pending, (s) => { s.messagesLoading = true; })
      .addCase(fetchMessages.fulfilled, (s, a) => {
        s.messagesLoading = false;
        s.messages[a.payload.conversationId] = a.payload.messages;
      })
      .addCase(fetchMessages.rejected, (s) => { s.messagesLoading = false; });

    builder
      .addCase(startConversation.fulfilled, (s, a) => {
        const exists = s.conversations.some(c => c.id === a.payload.id);
        if (!exists) s.conversations.unshift(a.payload);
        s.activeConversation = a.payload;
      });
  },
});

export const { setActiveConversation, addMessage, setTyping, markConversationRead, updateTotalUnread } = chatSlice.actions;
export default chatSlice.reducer;
