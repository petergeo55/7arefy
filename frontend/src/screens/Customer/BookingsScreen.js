// src/screens/Customer/BookingsScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';

import { fetchBookings } from '../../store/slices/bookingsSlice';
import { COLORS, SIZES, BOOKING_STATUS, SHADOWS } from '../../constants/theme';

const STATUS_TABS = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'قيد الانتظار' },
  { key: 'accepted', label: 'مقبول' },
  { key: 'in_progress', label: 'جارٍ' },
  { key: 'completed', label: 'مكتمل' },
  { key: 'cancelled', label: 'ملغي' },
];

function BookingCard({ booking, onPress }) {
  const st = BOOKING_STATUS[booking.status] || BOOKING_STATUS.pending;
  const worker = booking.worker;
  const scheduledDate = new Date(booking.scheduled_at);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      {/* Status bar accent */}
      <View style={[styles.cardAccent, { backgroundColor: st.color }]} />

      <View style={styles.cardInner}>
        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={styles.workerAvatar}>
            <Text style={styles.workerAvatarText}>
              {worker?.name?.substring(0, 2).toUpperCase() || '??'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.workerName} numberOfLines={1}>
              {worker?.name_ar || worker?.name || 'حرفي'}
            </Text>
            <Text style={styles.bookingNum}>#{booking.booking_number}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
            <Text style={[styles.statusText, { color: st.color }]}>{st.labelAr}</Text>
          </View>
        </View>

        {/* Info rows */}
        <View style={styles.infoRows}>
          <View style={styles.infoRow}>
            <Ionicons name="construct-outline" size={14} color={COLORS.gray400} />
            <Text style={styles.infoText} numberOfLines={1}>
              {booking.service?.name_ar || booking.service?.name || 'خدمة عامة'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray400} />
            <Text style={styles.infoText}>
              {scheduledDate.toLocaleDateString('ar-EG', {
                weekday: 'short', day: 'numeric', month: 'short',
              })}
              {'  '}
              {scheduledDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.gray400} />
            <Text style={styles.infoText} numberOfLines={1}>{booking.address}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.cardFooter}>
          <Text style={styles.price}>
            {booking.final_price || booking.estimated_price
              ? `${booking.final_price || booking.estimated_price} جنيه`
              : 'السعر عند الانتهاء'}
          </Text>
          <TouchableOpacity style={styles.detailBtn} onPress={onPress}>
            <Text style={styles.detailBtnText}>التفاصيل</Text>
            <Ionicons name="chevron-back" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* In-progress indicator */}
        {booking.status === 'in_progress' && (
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '65%' }]} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function BookingsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { list: bookings, loading } = useSelector((s) => s.bookings);
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => {
    dispatch(fetchBookings({ page: 1, limit: 50 }));
  }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchBookings({ page: 1, limit: 50 }));
    setRefreshing(false);
  };

  const filtered = activeTab === 'all'
    ? bookings
    : bookings.filter((b) => b.status === activeTab);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>حجوزاتي</Text>
      </View>

      {/* Status tabs */}
      <FlatList
        horizontal
        data={STATUS_TABS}
        keyExtractor={(t) => t.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, activeTab === item.key && styles.tabActive]}
            onPress={() => setActiveTab(item.key)}
          >
            <Text style={[styles.tabText, activeTab === item.key && styles.tabTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Booking list */}
      {loading && !refreshing ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>لا توجد حجوزات</Text>
          <Text style={styles.emptyText}>احجز أول خدمة لك الآن</Text>
          <TouchableOpacity
            style={styles.bookBtn}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={styles.bookBtnText}>ابحث عن حرفي</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onPress={() => navigation.navigate('BookingDetail', { bookingId: item.id, booking: item })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  headerTitle: { fontSize: SIZES.title, fontWeight: '700', color: COLORS.gray800 },
  tabsList: { paddingHorizontal: 16, paddingVertical: 12 },
  tab: {
    paddingHorizontal: 18, paddingVertical: 9,
    marginHorizontal: 4,
    borderRadius: SIZES.radiusFull, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: SIZES.small, color: COLORS.gray500, fontWeight: '500', textAlign: 'center' },
  tabTextActive: { color: '#fff' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 12, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg,
    flexDirection: 'row', overflow: 'hidden', ...SHADOWS.sm,
  },
  cardAccent: { width: 4 },
  cardInner: { flex: 1, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  workerAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 14, fontWeight: '700', color: '#185FA5' },
  workerName: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  bookingNum: { fontSize: SIZES.caption, color: COLORS.gray400, marginTop: 1, fontFamily: 'monospace' },
  statusBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: SIZES.radiusFull,
  },
  statusText: { fontSize: SIZES.caption, fontWeight: '600' },
  infoRows: { gap: 6, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: SIZES.small, color: COLORS.gray500, flex: 1 },
  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 10, borderTopWidth: 0.5, borderColor: COLORS.border,
  },
  price: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.primary },
  detailBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailBtnText: { fontSize: SIZES.small, color: COLORS.primary, fontWeight: '500' },
  progressBar: {
    height: 3, backgroundColor: COLORS.gray100, borderRadius: 2,
    marginTop: 10, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  emptyIcon: { fontSize: 52 },
  emptyTitle: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray700 },
  emptyText: { fontSize: SIZES.body, color: COLORS.gray400, textAlign: 'center' },
  bookBtn: {
    marginTop: 8, backgroundColor: COLORS.primary,
    paddingHorizontal: 28, paddingVertical: 13, borderRadius: SIZES.radiusLg,
  },
  bookBtnText: { color: '#fff', fontSize: SIZES.body, fontWeight: '700' },
});
