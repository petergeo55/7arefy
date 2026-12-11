// src/screens/Customer/BookingDetailScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { updateBookingStatus } from '../../store/slices/bookingsSlice';
import { COLORS, SIZES, BOOKING_STATUS, SHADOWS } from '../../constants/theme';
import api from '../../services/api';

const STATUS_FLOW = ['pending', 'accepted', 'in_progress', 'completed'];

function StatusStep({ label, done, active, isLast }) {
  return (
    <View style={styles.statusStep}>
      <View style={[styles.statusDot, done && styles.statusDotDone, active && styles.statusDotActive]}>
        {done
          ? <Ionicons name="checkmark" size={14} color="#fff" />
          : <View style={active ? styles.statusDotInner : null} />
        }
      </View>
      {!isLast && <View style={[styles.statusLine, done && styles.statusLineDone]} />}
      <Text style={[styles.statusLabel, (done || active) && styles.statusLabelActive]}>{label}</Text>
    </View>
  );
}

export default function BookingDetailScreen({ navigation, route }) {
  const { bookingId, booking: initialBooking, isNew } = route.params;
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [booking, setBooking] = useState(initialBooking || null);
  const [loading, setLoading] = useState(!initialBooking);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (bookingId && !initialBooking) loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      const res = await api.get(`/bookings/${bookingId}`);
      setBooking(res.data.data.booking);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const handleCancel = () => {
    Alert.alert('إلغاء الحجز', 'هل أنت متأكد أنك تريد إلغاء هذا الحجز؟', [
      { text: 'لا', style: 'cancel' },
      {
        text: 'نعم، إلغاء', style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          const result = await dispatch(updateBookingStatus({ id: booking.id, status: 'cancelled' }));
          if (updateBookingStatus.fulfilled.match(result)) {
            setBooking(result.payload);
          }
          setCancelling(false);
        },
      },
    ]);
  };

  const handleCall = () => {
    const phone = booking?.worker?.phone;
    if (phone) Linking.openURL(`tel:${phone}`);
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!booking) return null;

  const st = BOOKING_STATUS[booking.status] || BOOKING_STATUS.pending;
  const worker = booking.worker;
  const service = booking.service;
  const currentStep = STATUS_FLOW.indexOf(booking.status);
  const canCancel = ['pending', 'accepted'].includes(booking.status);
  const canReview = booking.status === 'completed' && !booking.is_rated;
  const scheduledDate = new Date(booking.scheduled_at);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>#{booking.booking_number}</Text>
        <TouchableOpacity onPress={handleCall} style={styles.callBtn}>
          <Ionicons name="call-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Status banner */}
        <View style={[styles.statusBanner, { backgroundColor: st.bg }]}>
          <Text style={[styles.statusBannerText, { color: st.color }]}>{st.labelAr}</Text>
          {isNew && <Text style={styles.newTag}>✓ تم الحجز بنجاح!</Text>}
        </View>

        {/* Status progress */}
        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>حالة الطلب</Text>
          <View style={styles.stepsRow}>
            {STATUS_FLOW.map((s, i) => (
              <StatusStep
                key={s}
                label={BOOKING_STATUS[s]?.labelAr || s}
                done={currentStep > i}
                active={currentStep === i}
                isLast={i === STATUS_FLOW.length - 1}
              />
            ))}
          </View>
        </View>

        {/* Worker info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>الحرفي</Text>
          <View style={styles.workerRow}>
            <View style={styles.workerAvatar}>
              <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.workerName}>{worker?.name_ar || worker?.name}</Text>
              <View style={styles.ratingRow}>
                {[1,2,3,4,5].map(i => (
                  <Ionicons key={i} name="star" size={12} color={COLORS.warning} />
                ))}
                <Text style={styles.ratingText}>4.9</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.chatBtn}
              onPress={async () => {
                const res = await api.post('/chat/conversations', { other_user_id: worker?.id, booking_id: booking.id });
                navigation.navigate('Chat', { conversationId: res.data.data.conversation.id, worker });
              }}
            >
              <Ionicons name="chatbubble-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Booking details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>تفاصيل الحجز</Text>
          <View style={styles.detailRows}>
            <View style={styles.detailRow}>
              <Ionicons name="construct-outline" size={16} color={COLORS.gray400} />
              <Text style={styles.detailKey}>الخدمة</Text>
              <Text style={styles.detailVal}>{service?.name_ar || service?.name || 'خدمة عامة'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.gray400} />
              <Text style={styles.detailKey}>الموعد</Text>
              <Text style={styles.detailVal}>
                {scheduledDate.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}
                {'  '}
                {scheduledDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={16} color={COLORS.gray400} />
              <Text style={styles.detailKey}>العنوان</Text>
              <Text style={styles.detailVal} numberOfLines={2}>{booking.address}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color={COLORS.gray400} />
              <Text style={styles.detailKey}>الدفع</Text>
              <Text style={styles.detailVal}>{booking.payment_method === 'cash' ? 'كاش' : 'أونلاين'}</Text>
            </View>
          </View>
        </View>

        {/* Price summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>الفاتورة</Text>
          <View style={styles.detailRow}>
            <Ionicons name="pricetag-outline" size={16} color={COLORS.gray400} />
            <Text style={styles.detailKey}>تكلفة الخدمة</Text>
            <Text style={styles.detailVal}>{booking.estimated_price || '—'} جنيه</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="storefront-outline" size={16} color={COLORS.gray400} />
            <Text style={styles.detailKey}>رسوم المنصة</Text>
            <Text style={styles.detailVal}>{booking.platform_fee || 15} جنيه</Text>
          </View>
          <View style={[styles.detailRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>الإجمالي</Text>
            <Text style={styles.totalVal}>
              {(parseFloat(booking.final_price || booking.estimated_price || 0) + parseFloat(booking.platform_fee || 15)).toFixed(0)} جنيه
            </Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          {canReview && (
            <TouchableOpacity
              style={styles.reviewBtn}
              onPress={() => navigation.navigate('Review', { booking })}
            >
              <Ionicons name="star" size={18} color="#fff" />
              <Text style={styles.reviewBtnText}>قيّم الحرفي</Text>
            </TouchableOpacity>
          )}
          {canCancel && (
            <TouchableOpacity
              style={[styles.cancelBtn, cancelling && { opacity: 0.6 }]}
              onPress={handleCancel}
              disabled={cancelling}
            >
              {cancelling
                ? <ActivityIndicator color={COLORS.error} />
                : <Text style={styles.cancelBtnText}>إلغاء الحجز</Text>
              }
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  backBtn: { width: 40, justifyContent: 'center' },
  headerTitle: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800, fontFamily: 'monospace' },
  callBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  statusBanner: { padding: 16, alignItems: 'center' },
  statusBannerText: { fontSize: SIZES.subtitle, fontWeight: '700' },
  newTag: { fontSize: SIZES.small, color: COLORS.success, marginTop: 4, fontWeight: '600' },
  progressSection: { backgroundColor: COLORS.surface, padding: 20, marginVertical: 8 },
  sectionTitle: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray700, marginBottom: 14 },
  stepsRow: { flexDirection: 'row', alignItems: 'flex-start' },
  statusStep: { flex: 1, alignItems: 'center' },
  statusDot: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 2, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  statusDotDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  statusDotActive: { borderColor: COLORS.warning, backgroundColor: COLORS.warningLight },
  statusDotInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.warning },
  statusLine: { position: 'absolute', top: 14, left: '60%', right: '-60%', height: 2, backgroundColor: COLORS.border },
  statusLineDone: { backgroundColor: COLORS.success },
  statusLabel: { fontSize: 10, color: COLORS.gray400, marginTop: 6, textAlign: 'center' },
  statusLabelActive: { color: COLORS.gray700, fontWeight: '600' },
  card: { backgroundColor: COLORS.surface, padding: 20, marginBottom: 8 },
  workerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  workerAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 15, fontWeight: '700', color: '#185FA5' },
  workerName: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray800 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 3 },
  ratingText: { fontSize: SIZES.small, color: COLORS.gray500, marginLeft: 4 },
  chatBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  detailRows: { gap: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  detailKey: { fontSize: SIZES.body, color: COLORS.gray500, width: 80 },
  detailVal: { fontSize: SIZES.body, color: COLORS.gray800, flex: 1, fontWeight: '500' },
  totalRow: { paddingTop: 12, borderTopWidth: 0.5, borderColor: COLORS.border, marginTop: 8 },
  totalLabel: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800, flex: 1 },
  totalVal: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.primary },
  actions: { padding: 16, gap: 10 },
  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.warning, borderRadius: SIZES.radiusLg, paddingVertical: 15,
  },
  reviewBtnText: { color: '#fff', fontSize: SIZES.body, fontWeight: '700' },
  cancelBtn: {
    alignItems: 'center', paddingVertical: 14,
    borderRadius: SIZES.radiusLg, borderWidth: 1.5, borderColor: COLORS.error,
  },
  cancelBtnText: { color: COLORS.error, fontSize: SIZES.body, fontWeight: '600' },
});
