// src/store/slices/bookingsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../../services/api';

export const createBooking = createAsyncThunk(
  'bookings/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/bookings', data);
      return res.data.data.booking;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create booking');
    }
  }
);

export const fetchBookings = createAsyncThunk(
  'bookings/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await apiService.get('/bookings', { params });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch bookings');
    }
  }
);

export const updateBookingStatus = createAsyncThunk(
  'bookings/updateStatus',
  async ({ id, status, ...rest }, { rejectWithValue }) => {
    try {
      const res = await apiService.patch(`/bookings/${id}/status`, { status, ...rest });
      return res.data.data.booking;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update booking');
    }
  }
);

export const submitReview = createAsyncThunk(
  'bookings/review',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiService.post('/reviews', data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit review');
    }
  }
);

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState: {
    list: [],
    activeBooking: null,
    loading: false,
    submitting: false,
    error: null,
  },
  reducers: {
    setActiveBooking: (state, action) => { state.activeBooking = action.payload; },
    updateBookingInList: (state, action) => {
      const idx = state.list.findIndex(b => b.id === action.payload.id);
      if (idx !== -1) state.list[idx] = { ...state.list[idx], ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBooking.pending, (s) => { s.submitting = true; s.error = null; })
      .addCase(createBooking.fulfilled, (s, a) => {
        s.submitting = false;
        s.activeBooking = a.payload;
        s.list.unshift(a.payload);
      })
      .addCase(createBooking.rejected, (s, a) => { s.submitting = false; s.error = a.payload; });

    builder
      .addCase(fetchBookings.pending, (s) => { s.loading = true; })
      .addCase(fetchBookings.fulfilled, (s, a) => { s.loading = false; s.list = a.payload.bookings; })
      .addCase(fetchBookings.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    builder
      .addCase(updateBookingStatus.fulfilled, (s, a) => {
        const idx = s.list.findIndex(b => b.id === a.payload.id);
        if (idx !== -1) s.list[idx] = a.payload;
        if (s.activeBooking?.id === a.payload.id) s.activeBooking = a.payload;
      });
  },
});

export const { setActiveBooking, updateBookingInList } = bookingsSlice.actions;
export default bookingsSlice.reducer;
