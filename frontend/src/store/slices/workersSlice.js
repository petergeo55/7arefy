// src/store/slices/workersSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../../services/api';

export const fetchWorkers = createAsyncThunk(
  'workers/fetch',
  async (params, { rejectWithValue }) => {
    try {
      const res = await apiService.get('/workers', { params });
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch workers');
    }
  }
);

export const fetchRecommended = createAsyncThunk(
  'workers/recommended',
  async (params, { rejectWithValue }) => {
    try {
      const res = await apiService.get('/workers/recommended', { params });
      return res.data.data.workers;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to get recommendations');
    }
  }
);

export const fetchWorkerById = createAsyncThunk(
  'workers/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await apiService.get(`/workers/${id}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Worker not found');
    }
  }
);

const workersSlice = createSlice({
  name: 'workers',
  initialState: {
    list: [],
    recommended: [],
    selectedWorker: null,
    selectedWorkerReviews: [],
    loading: false,
    recommendedLoading: false,
    error: null,
    pagination: null,
    filters: {
      category_id: null,
      min_rating: 0,
      sort: 'ai_score',
    },
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearSelectedWorker: (state) => { state.selectedWorker = null; state.selectedWorkerReviews = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkers.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchWorkers.fulfilled, (s, a) => {
        s.loading = false;
        s.list = a.payload.workers;
        s.pagination = a.payload.pagination;
      })
      .addCase(fetchWorkers.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    builder
      .addCase(fetchRecommended.pending, (s) => { s.recommendedLoading = true; })
      .addCase(fetchRecommended.fulfilled, (s, a) => { s.recommendedLoading = false; s.recommended = a.payload; })
      .addCase(fetchRecommended.rejected, (s) => { s.recommendedLoading = false; });

    builder
      .addCase(fetchWorkerById.pending, (s) => { s.loading = true; s.selectedWorker = null; })
      .addCase(fetchWorkerById.fulfilled, (s, a) => {
        s.loading = false;
        s.selectedWorker = a.payload.worker;
        s.selectedWorkerReviews = a.payload.reviews;
      })
      .addCase(fetchWorkerById.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { setFilters, clearSelectedWorker } = workersSlice.actions;
export default workersSlice.reducer;


// ═══════════════════════════════════════════════════════
// src/store/slices/bookingsSlice.js (inline for brevity)
// ═══════════════════════════════════════════════════════
