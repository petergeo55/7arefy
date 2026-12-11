// src/screens/Customer/HomeScreen.js
import React, { useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, StatusBar, Dimensions, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import * as Location from 'expo-location';

import { fetchRecommended } from '../../store/slices/workersSlice';
import { fetchBookings } from '../../store/slices/bookingsSlice';
import { setUserLocation } from '../../store/slices/appSlice';
import WorkerCard from '../../components/worker/WorkerCard';
import CategoryGrid from '../../components/common/CategoryGrid';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import MapPreview from '../../components/common/MapPreview';
import { COLORS, SIZES, SHADOWS, CATEGORIES } from '../../constants/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { recommended, recommendedLoading } = useSelector((s) => s.workers);
  const { userLocation } = useSelector((s) => s.app);
  const { list: bookings } = useSelector((s) => s.bookings);
  const [refreshing, setRefreshing] = React.useState(false);

  // Active booking (in_progress or accepted)
  const activeBooking = bookings.find(b =>
    ['accepted', 'in_progress'].includes(b.status)
  );

  const loadData = useCallback(async () => {
    // Request location permission
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { latitude, longitude } = loc.coords;
        // Reverse geocode for city name
        const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
        dispatch(setUserLocation({
          latitude, longitude,
          city: geo?.city || geo?.district || 'Cairo',
          address: `${geo?.district || ''}, ${geo?.city || 'Cairo'}`,
        }));
        dispatch(fetchRecommended({ lat: latitude, lng: longitude }));
      } else {
        dispatch(fetchRecommended({}));
      }
    } catch {
      dispatch(fetchRecommended({}));
    }
    dispatch(fetchBookings({ page: 1, limit: 5 }));
  }, [dispatch]);

  useEffect(() => { loadData(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'مساء الخير';
    return 'مساء النور';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>{greeting()}،</Text>
              <Text style={styles.username}>{user?.name_ar || user?.name}</Text>
              {userLocation && (
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.locationText}>{userLocation.address || userLocation.city}</Text>
                </View>
              )}
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Ionicons name="notifications-outline" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search bar */}
          <TouchableOpacity
            style={styles.searchBar}
            onPress={() => navigation.navigate('Search', { screen: 'SearchMain' })}
          >
            <Ionicons name="search-outline" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={styles.searchPlaceholder}>ابحث عن كهربائي، سباك، نجار...</Text>
            <Ionicons name="options-outline" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Active booking banner */}
        {activeBooking && (
          <TouchableOpacity
            style={styles.activeBanner}
            onPress={() => navigation.navigate('Bookings', { screen: 'BookingDetail', params: { id: activeBooking.id } })}
          >
            <View style={styles.activeBannerIcon}>
              <Ionicons name="construct" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>
                {activeBooking.status === 'in_progress' ? '🔧 العامل في الطريق!' : '✅ تم قبول طلبك'}
              </Text>
              <Text style={styles.activeBannerSub}>
                {activeBooking.worker?.name_ar || activeBooking.worker?.name}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}

        {/* Map preview with nearby workers */}
        {userLocation && (
          <View style={styles.section}>
            <MapPreview
              latitude={userLocation.latitude}
              longitude={userLocation.longitude}
              workers={recommended}
              onPress={() => navigation.navigate('MapSearch')}
            />
          </View>
        )}

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الفئات</Text>
          </View>
          <CategoryGrid
            categories={CATEGORIES}
            onSelect={(cat) => navigation.navigate('Search', {
              screen: 'SearchMain',
              params: { category: cat }
            })}
          />
        </View>

        {/* AI Recommended Workers */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.aiLabel}>
              <Text style={styles.aiLabelText}>🤖</Text>
              <Text style={styles.sectionTitle}>موصى به</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Search', { screen: 'SearchMain' })}>
              <Text style={styles.seeAll}>عرض الكل</Text>
            </TouchableOpacity>
          </View>

          {recommendedLoading ? (
            <SkeletonLoader type="worker-card" count={2} />
          ) : recommended.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>لا يوجد عمال متاحون حالياً</Text>
            </View>
          ) : (
            recommended.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                showAIScore
                onPress={() => navigation.navigate('WorkerProfile', { workerId: worker.id })}
                onBook={() => navigation.navigate('BookingForm', { worker })}
              />
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primary, paddingBottom: 20, paddingHorizontal: 16 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  greeting: { fontSize: SIZES.small, color: 'rgba(255,255,255,0.8)', fontWeight: '400' },
  username: { fontSize: SIZES.title, fontWeight: '700', color: '#fff', marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: SIZES.radiusMd, paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 4,
  },
  searchPlaceholder: { flex: 1, color: 'rgba(255,255,255,0.75)', fontSize: SIZES.body },

  scroll: { flex: 1 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  seeAll: { fontSize: SIZES.small, color: COLORS.primary, fontWeight: '600' },
  aiLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  aiLabelText: { fontSize: 18 },

  activeBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.primaryLight, borderRadius: SIZES.radiusMd,
    padding: 14, marginHorizontal: 16, marginTop: 16,
    borderWidth: 1, borderColor: COLORS.primaryMid,
  },
  activeBannerIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.sm,
  },
  activeBannerTitle: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.primaryDark },
  activeBannerSub: { fontSize: SIZES.small, color: COLORS.gray500, marginTop: 2 },

  emptyState: { padding: 24, alignItems: 'center' },
  emptyText: { fontSize: SIZES.body, color: COLORS.gray400 },
});
