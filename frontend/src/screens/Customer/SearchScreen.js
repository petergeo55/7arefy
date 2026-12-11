// src/screens/Customer/SearchScreen.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import { fetchWorkers, setFilters } from '../../store/slices/workersSlice';
import WorkerCard from '../../components/worker/WorkerCard';
import FilterModal from '../../components/worker/FilterModal';
import { COLORS, SIZES, CATEGORIES } from '../../constants/theme';

const SORT_OPTIONS = [
  { key: 'ai_score', label: '🤖 الأفضل' },
  { key: 'rating', label: '⭐ التقييم' },
  { key: 'distance', label: '📍 الأقرب' },
  { key: 'price', label: '💰 السعر' },
];

export default function SearchScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { list: workers, loading, pagination, filters } = useSelector((s) => s.workers);
  const { userLocation } = useSelector((s) => s.app);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(route.params?.category || null);
  const [selectedSort, setSelectedSort] = useState('ai_score');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const searchTimeout = useRef(null);

  const doSearch = useCallback((overrides = {}) => {
    const params = {
      search: query,
      category_id: selectedCategory?.id || undefined,
      sort: selectedSort,
      page: 1,
      limit: 20,
      lat: userLocation?.latitude,
      lng: userLocation?.longitude,
      ...overrides,
    };
    dispatch(fetchWorkers(params));
    setPage(1);
  }, [query, selectedCategory, selectedSort, userLocation, dispatch]);

  useEffect(() => {
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => doSearch(), 400);
    return () => clearTimeout(searchTimeout.current);
  }, [query, selectedCategory, selectedSort]);

  const loadMore = () => {
    if (!loading && pagination && page < pagination.pages) {
      const nextPage = page + 1;
      setPage(nextPage);
      dispatch(fetchWorkers({
        search: query,
        category_id: selectedCategory?.id,
        sort: selectedSort,
        page: nextPage,
        limit: 20,
        lat: userLocation?.latitude,
        lng: userLocation?.longitude,
      }));
    }
  };

  const renderWorker = ({ item }) => (
    <WorkerCard
      worker={item}
      showDistance
      onPress={() => navigation.navigate('WorkerProfile', { workerId: item.id })}
      onBook={() => navigation.navigate('BookingForm', { worker: item })}
    />
  );

  const renderHeader = () => (
    <View>
      {/* Category chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesRow}>
        <TouchableOpacity
          style={[styles.catChip, !selectedCategory && styles.catChipActive]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[styles.catChipText, !selectedCategory && styles.catChipTextActive]}>الكل</Text>
        </TouchableOpacity>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, selectedCategory?.id === cat.id && styles.catChipActive]}
            onPress={() => setSelectedCategory(selectedCategory?.id === cat.id ? null : cat)}
          >
            <Text>{cat.icon}</Text>
            <Text style={[styles.catChipText, selectedCategory?.id === cat.id && styles.catChipTextActive]}>
              {cat.nameAr}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sort options */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortChip, selectedSort === opt.key && styles.sortChipActive]}
            onPress={() => setSelectedSort(opt.key)}
          >
            <Text style={[styles.sortChipText, selectedSort === opt.key && styles.sortChipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {loading ? 'جاري البحث...' : `${pagination?.total || workers.length} نتيجة`}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    !loading && (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>لا توجد نتائج</Text>
        <Text style={styles.emptyText}>جرب تغيير الفئة أو الكلمة البحثية</Text>
      </View>
    )
  );

  const renderFooter = () => (
    loading && page > 1 ? (
      <ActivityIndicator color={COLORS.primary} style={{ padding: 20 }} />
    ) : null
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={18} color={COLORS.gray400} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث عن خدمة أو اسم حرفي..."
            placeholderTextColor={COLORS.gray400}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.gray400} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
          <Ionicons name="options" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Results */}
      <FlatList
        data={workers}
        keyExtractor={(item) => item.id}
        renderItem={renderWorker}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Top loading indicator */}
      {loading && page === 1 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {/* Filter modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(filterData) => {
          setShowFilters(false);
          dispatch(setFilters(filterData));
          doSearch(filterData);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  searchInput: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.gray100, borderRadius: SIZES.radiusMd,
    paddingHorizontal: 12, paddingVertical: 9,
  },
  input: { flex: 1, fontSize: SIZES.body, color: COLORS.gray800 },
  filterBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  categoriesRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catChipText: { fontSize: SIZES.small, color: COLORS.gray600, fontWeight: '500' },
  catChipTextActive: { color: '#fff' },
  sortRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  sortChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  sortChipActive: { backgroundColor: COLORS.secondaryLight, borderColor: COLORS.secondary },
  sortChipText: { fontSize: SIZES.small, color: COLORS.gray600 },
  sortChipTextActive: { color: '#fff', fontWeight: '600' },
  resultsRow: { paddingHorizontal: 16, paddingBottom: 8 },
  resultsText: { fontSize: SIZES.small, color: COLORS.gray500 },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray700 },
  emptyText: { fontSize: SIZES.body, color: COLORS.gray400, marginTop: 6 },
  loadingOverlay: {
    position: 'absolute', inset: 0, top: 70,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(248,247,244,0.8)',
  },
});
