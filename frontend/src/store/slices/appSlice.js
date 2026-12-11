// src/store/slices/appSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

export const fetchCategories = createAsyncThunk('app/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/categories');
    return res.data.data.categories;
  } catch (e) { return rejectWithValue(e.message); }
});

export const loadLanguage = createAsyncThunk('app/loadLanguage', async () => {
  const lang = await AsyncStorage.getItem('app_language');
  return lang || 'ar';
});

const appSlice = createSlice({
  name: 'app',
  initialState: {
    language: 'ar',
    userLocation: null,
    categories: [],
    categoriesLoading: false,
    isOnboarded: false,
    notificationCount: 0,
  },
  reducers: {
    setLanguage: (s, { payload }) => {
      s.language = payload;
      AsyncStorage.setItem('app_language', payload);
    },
    setUserLocation: (s, { payload }) => { s.userLocation = payload; },
    setIsOnboarded: (s, { payload }) => { s.isOnboarded = payload; },
    setNotificationCount: (s, { payload }) => { s.notificationCount = payload; },
    decrementNotifications: (s) => { s.notificationCount = Math.max(0, s.notificationCount - 1); },
  },
  extraReducers: (b) => {
    b
      .addCase(fetchCategories.pending, (s) => { s.categoriesLoading = true; })
      .addCase(fetchCategories.fulfilled, (s, { payload }) => { s.categoriesLoading = false; s.categories = payload; })
      .addCase(fetchCategories.rejected, (s) => { s.categoriesLoading = false; })
      .addCase(loadLanguage.fulfilled, (s, { payload }) => { s.language = payload; });
  },
});

export const { setLanguage, setUserLocation, setIsOnboarded, setNotificationCount, decrementNotifications } = appSlice.actions;
export default appSlice.reducer;
