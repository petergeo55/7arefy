// src/screens/Customer/MyBookingsScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import { fetchBookings } from '../../store/slices/bookingSlice';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

const STATUS_FILTERS = ['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'];

const STATUS_CONFIG = {
  pending:     { color: COLORS.warning,    bg: COLORS.warningLight,  icon: 'time-outline',          label: 'pending' },
  accepted:    { color: COLORS.info,       bg: COLORS.infoLight,     icon: 'checkmark-circle-outline', label: 'accepted' },
  in_progress: { color: COLORS.primary,   bg: COLORS.primaryLight,  icon: 'construct-outline',     label: 'inProgress' },
  completed:   { color: COLORS.success,   bg: COLORS.successLight,  icon: 'checkmark-done-circle', label: 'completed' },
  cancelled:   { color: COLORS.textSecondary, bg: COLORS.backgroundSecondary, icon: 'close-circle-outline', label: 'cancelled' },
  rejected:    { color: COLORS.error,     bg: COLORS.errorLight,    icon: 'ban-outline',           label: 'rejected' },
};

function BookingCard({ booking, onPress, rtl }) {
  const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
  const worker = booking.worker;
  const service = booking.service;
  const date = new Date(booking.scheduled_at);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Card Header */}
      <View style={[styles.cardHeader, rtl && styles.rtlRow]}>
        <View style={styles.workerAvatar}>
          <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.workerName}>{rtl ? worker?.name_ar : worker?.name}</Text>
          <Text style={styles.bookingNum}>#{booking.booking_number}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Ionicons name={status.icon} size={12} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{t(status.label)}</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      {/* Card Body */}
      <View style={styles.cardBody}>
        <View style={[styles.cardRow, rtl && styles.rtlRow]}>
          <Ionicons name="construct-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.cardRowText}>{rtl ? service?.name_ar : service?.name || 'General Service'}</Text>
        </View>
        <View style={[styles.cardRow, rtl && styles.rtlRow]}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.cardRowText}>
            {date.toLocaleDateString(rtl ? 'ar-EG' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            {'  '}
            {date.toLocaleTimeString(rtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={[styles.cardRow, rtl && styles.rtlRow]}>
          <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.cardRowText} numberOfLines={1}>{booking.address}</Text>
        </View>
      </View>

      {/* Card Footer */}
      <View style={[styles.cardFooter, rtl && styles.rtlRow]}>
        <Text style={styles.totalPrice}>
          {booking.final_price || booking.estimated_price || '—'} {t('egp')}
        </Text>
        {booking.status === 'completed' && !booking.is_rated && (
          <TouchableOpacity style={styles.rateBtn} onPress={() => onPress('rate')}>
            <Ionicons name="star-outline" size={14} color={COLORS.primary} />
            <Text style={styles.rateBtnText}>{t('rateWorker')}</Text>
          </TouchableOpacity>
        )}
        {(booking.status === 'pending' || booking.status === 'accepted') && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => onPress('cancel')}>
            <Text style={styles.cancelBtnText}>{t('cancel')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Progress Bar for in_progress */}
      {booking.status === 'in_progress' && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '60%' }]} />
          </View>
          <Text style={styles.progressText}>In progress...</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function MyBookingsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { list: bookings, loading } = useSelector((s) => s.bookings);
  const rtl = isRTL();
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchBookings());
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchBookings());
    setRefreshing(false);
  };

  const filtered = activeFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === activeFilter);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('myBookings')}</Text>
      </View>

      {/* Filter Tabs */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={STATUS_FILTERS}
        keyExtractor={item => item}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, activeFilter === item && styles.filterChipActive]}
            onPress={() => setActiveFilter(item)}
          >
            <Text style={[styles.filterChipText, activeFilter === item && styles.filterChipTextActive]}>
              {item === 'all' ? 'All' : t(STATUS_CONFIG[item]?.label || item)}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading && !refreshing ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={56} color={COLORS.textTertiary} />
          <Text style={styles.emptyTitle}>{t('noData')}</Text>
          <Text style={styles.emptySubtitle}>Book a worker to see your bookings here</Text>
          <TouchableOpacity style={styles.findBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.findBtnText}>Find Workers</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              rtl={rtl}
              onPress={(action) => {
                if (action === 'rate') {
                  navigation.navigate('RateWorker', { booking: item });
                } else {
                  navigation.navigate('BookingDetail', { booking: item });
                }
              }}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.backgroundTertiary },
  header: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.text },
  filterList: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  filterChip: {
    paddingHorizontal: SPACING.lg, paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: RADIUS.round, backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 0.5, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  filterChipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium, textAlign: 'center' },
  filterChipTextActive: { color: COLORS.primary },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xxl, gap: SPACING.md },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    ...SHADOWS.sm, overflow: 'hidden',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.md },
  rtlRow: { flexDirection: 'row-reverse' },
  workerAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.info },
  workerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  bookingNum: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 1 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.round,
  },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium },
  cardDivider: { height: 0.5, backgroundColor: COLORS.border, marginHorizontal: SPACING.md },
  cardBody: { padding: SPACING.md, gap: SPACING.sm },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  cardRowText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, flex: 1 },
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderTopWidth: 0.5, borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundSecondary,
  },
  totalPrice: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.primary },
  rateBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primaryLight, paddingHorizontal: SPACING.md, paddingVertical: 5,
    borderRadius: RADIUS.round,
  },
  rateBtnText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  cancelBtn: {
    paddingHorizontal: SPACING.md, paddingVertical: 5,
    borderRadius: RADIUS.round, borderWidth: 1, borderColor: COLORS.border,
  },
  cancelBtnText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  progressContainer: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md, paddingTop: 0 },
  progressBar: { height: 4, backgroundColor: COLORS.border, borderRadius: 2, overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 },
  progressText: { fontSize: FONTS.sizes.xs, color: COLORS.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  emptySubtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center' },
  findBtn: {
    marginTop: SPACING.md, backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md, borderRadius: RADIUS.lg,
  },
  findBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium },
});
