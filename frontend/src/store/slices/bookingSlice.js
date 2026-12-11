// src/store/slices/bookingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBookings = createAsyncThunk('bookings/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await api.get('/bookings', { params });
    return res.data.data.bookings;
  } catch (e) { return rejectWithValue(e.message); }
});

export const createBooking = createAsyncThunk('bookings/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/bookings', data);
    return res.data.data.booking;
  } catch (e) { return rejectWithValue(e.message || 'Booking failed'); }
});

export const updateBookingStatus = createAsyncThunk('bookings/updateStatus', async ({ id, status, ...rest }, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/bookings/${id}/status`, { status, ...rest });
    return res.data.data.booking;
  } catch (e) { return rejectWithValue(e.message); }
});

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: { list: [], loading: false, creating: false, error: null, current: null },
  reducers: {
    updateBookingInList: (s, { payload }) => {
      s.list = s.list.map(b => b.id === payload.id ? { ...b, ...payload } : b);
    },
    setCurrent: (s, { payload }) => { s.current = payload; },
  },
  extraReducers: (b) => {
    b
      .addCase(fetchBookings.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchBookings.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchBookings.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(createBooking.pending, (s) => { s.creating = true; s.error = null; })
      .addCase(createBooking.fulfilled, (s, { payload }) => { s.creating = false; s.list.unshift(payload); s.current = payload; })
      .addCase(createBooking.rejected, (s, { payload }) => { s.creating = false; s.error = payload; })
      .addCase(updateBookingStatus.fulfilled, (s, { payload }) => {
        s.list = s.list.map(b => b.id === payload.id ? payload : b);
      });
  },
});

export const { updateBookingInList, setCurrent } = bookingSlice.actions;
export default bookingSlice.reducer;
