// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../../services/api';
import { socketService } from '../../services/socketService';

// ─── Thunks ──────────────────────────────────────────────────────

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/auth/register', data);
      await AsyncStorage.setItem('token', res.data.data.token);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/auth/login', { email, password });
      await AsyncStorage.setItem('token', res.data.data.token);
      socketService.connect(res.data.data.token);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Login failed');
    }
  }
);

export const loginWithGoogle = createAsyncThunk(
  'auth/firebaseLogin',
  async ({ firebase_token, role }, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/auth/firebase', { firebase_token, role });
      await AsyncStorage.setItem('token', res.data.data.token);
      socketService.connect(res.data.data.token);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Google login failed');
    }
  }
);

export const loadStoredAuth = createAsyncThunk(
  'auth/loadStored',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return rejectWithValue('No stored session');
      apiService.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const res = await apiService.get('/auth/me');
      socketService.connect(token);
      return { ...res.data.data, token };
    } catch {
      await AsyncStorage.removeItem('token');
      return rejectWithValue('Session expired');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await apiService.post('/auth/logout');
    } catch { /* ignore */ }
    await AsyncStorage.removeItem('token');
    socketService.disconnect();
    delete apiService.defaults.headers.common['Authorization'];
  }
);

// ─── Slice ───────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    workerProfile: null,
    isAuthenticated: false,
    isLoading: true,  // true on app start (checking stored auth)
    isSubmitting: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    updateUser: (state, action) => {
      if (state.user) state.user = { ...state.user, ...action.payload };
    },
    updateWorkerProfile: (state, action) => {
      state.workerProfile = { ...state.workerProfile, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    // Register
    builder
      .addCase(registerUser.pending, (s) => { s.isSubmitting = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => {
        s.isSubmitting = false;
        s.isAuthenticated = true;
        s.user = a.payload.user;
        s.token = a.payload.token;
      })
      .addCase(registerUser.rejected, (s, a) => { s.isSubmitting = false; s.error = a.payload; });

    // Login
    builder
      .addCase(loginUser.pending, (s) => { s.isSubmitting = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.isSubmitting = false;
        s.isAuthenticated = true;
        s.user = a.payload.user;
        s.token = a.payload.token;
        apiService.defaults.headers.common['Authorization'] = `Bearer ${a.payload.token}`;
      })
      .addCase(loginUser.rejected, (s, a) => { s.isSubmitting = false; s.error = a.payload; });

    // Google login
    builder
      .addCase(loginWithGoogle.pending, (s) => { s.isSubmitting = true; s.error = null; })
      .addCase(loginWithGoogle.fulfilled, (s, a) => {
        s.isSubmitting = false;
        s.isAuthenticated = true;
        s.user = a.payload.user;
        s.token = a.payload.token;
        apiService.defaults.headers.common['Authorization'] = `Bearer ${a.payload.token}`;
      })
      .addCase(loginWithGoogle.rejected, (s, a) => { s.isSubmitting = false; s.error = a.payload; });

    // Load stored auth
    builder
      .addCase(loadStoredAuth.pending, (s) => { s.isLoading = true; })
      .addCase(loadStoredAuth.fulfilled, (s, a) => {
        s.isLoading = false;
        s.isAuthenticated = true;
        s.user = a.payload.user;
        s.token = a.payload.token;
        s.workerProfile = a.payload.workerProfile;
        apiService.defaults.headers.common['Authorization'] = `Bearer ${a.payload.token}`;
      })
      .addCase(loadStoredAuth.rejected, (s) => { s.isLoading = false; s.isAuthenticated = false; });

    // Logout
    builder
      .addCase(logoutUser.fulfilled, (s) => {
        s.user = null; s.token = null; s.workerProfile = null;
        s.isAuthenticated = false; s.error = null;
      });
  },
});

export const { clearError, updateUser, updateWorkerProfile } = authSlice.actions;
export default authSlice.reducer;
