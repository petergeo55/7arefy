// src/screens/Customer/BookingFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { createBooking } from '../../store/slices/bookingsSlice';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

export default function BookingFormScreen({ navigation, route }) {
  const { worker } = route.params;
  const dispatch = useDispatch();
  const { submitting } = useSelector((s) => s.bookings);
  const profile = worker?.workerProfile || {};
  const services = profile.services || [];

  const [selectedService, setSelectedService] = useState(services[0] || null);
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d;
  });
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState('cash');
  const [step, setStep] = useState(1);

  const servicePrice = selectedService
    ? parseFloat(selectedService.price) * (selectedService.price_type === 'hourly' ? (selectedService.estimated_hours || 1) : 1)
    : 0;
  const platformFee = 15;
  const total = servicePrice + platformFee;

  const handleConfirm = async () => {
    if (!address.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال عنوانك');
      return;
    }
    const result = await dispatch(createBooking({
      worker_id: worker.id,
      worker_service_id: selectedService?.id,
      scheduled_at: date.toISOString(),
      address,
      description: notes,
      payment_method: payment,
      estimated_price: servicePrice,
    }));
    if (createBooking.fulfilled.match(result)) {
      navigation.replace('BookingDetail', {
        bookingId: result.payload.id,
        booking: result.payload,
        isNew: true,
      });
    } else {
      Alert.alert('فشل الحجز', result.payload || 'حاول مرة أخرى');
    }
  };

  const addDay = (n) => {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    setDate(d);
  };

  const setHour = (h) => {
    const d = new Date(date);
    d.setHours(h, 0);
    setDate(d);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 1 ? setStep(s => s - 1) : navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>طلب حجز</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Steps */}
      <View style={styles.stepsRow}>
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <View style={[styles.stepDot, step >= s && styles.stepDotActive]}>
              {step > s
                ? <Ionicons name="checkmark" size={14} color="#fff" />
                : <Text style={[styles.stepNum, step >= s && styles.stepNumActive]}>{s}</Text>
              }
            </View>
            {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
          </React.Fragment>
        ))}
      </View>

      {/* Worker mini-card */}
      <View style={styles.workerRow}>
        <View style={styles.workerAvatar}>
          <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.workerName}>{worker?.name_ar || worker?.name}</Text>
          <Text style={styles.workerCat}>
            {profile.category?.icon} {profile.category?.name_ar || profile.category?.name}
            {'  '}
            <Text style={{ color: COLORS.success }}>● متاح</Text>
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── STEP 1: Service ── */}
        {step === 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>اختر الخدمة</Text>
            {services.length > 0 ? services.map((svc) => (
              <TouchableOpacity
                key={svc.id}
                style={[styles.serviceCard, selectedService?.id === svc.id && styles.serviceCardActive]}
                onPress={() => setSelectedService(svc)}
              >
                <View style={[styles.radio, selectedService?.id === svc.id && styles.radioActive]}>
                  {selectedService?.id === svc.id && <View style={styles.radioDot} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{svc.name_ar || svc.name}</Text>
                  {svc.estimated_hours && (
                    <Text style={styles.serviceHours}>⏱ ~{svc.estimated_hours} ساعة</Text>
                  )}
                </View>
                <Text style={styles.servicePrice}>
                  {svc.price} جنيه{svc.price_type === 'hourly' ? '/ساعة' : ''}
                </Text>
              </TouchableOpacity>
            )) : (
              <View style={styles.serviceCard}>
                <Text style={styles.serviceName}>خدمة عامة</Text>
                <Text style={styles.servicePrice}>{profile.hourly_rate || '—'} جنيه/ساعة</Text>
              </View>
            )}
          </View>
        )}

        {/* ── STEP 2: Date, Time, Address ── */}
        {step === 2 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>التاريخ والوقت</Text>
            {/* Quick date buttons */}
            <View style={styles.dateRow}>
              {[0, 1, 2, 3, 4].map((offset) => {
                const d = new Date(); d.setDate(d.getDate() + offset);
                const isSelected = date.toDateString() === d.toDateString();
                return (
                  <TouchableOpacity
                    key={offset}
                    style={[styles.dateChip, isSelected && styles.dateChipActive]}
                    onPress={() => {
                      const newDate = new Date(d);
                      newDate.setHours(date.getHours(), 0);
                      setDate(newDate);
                    }}
                  >
                    <Text style={[styles.dateChipDay, isSelected && styles.dateChipTextActive]}>
                      {offset === 0 ? 'اليوم' : d.toLocaleDateString('ar-EG', { weekday: 'short' })}
                    </Text>
                    <Text style={[styles.dateChipNum, isSelected && styles.dateChipTextActive]}>
                      {d.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>الوقت</Text>
            <View style={styles.timeRow}>
              {[8, 9, 10, 11, 12, 14, 16, 18].map((h) => {
                const label = h < 12 ? `${h} ص` : h === 12 ? '12 ظ' : `${h - 12} م`;
                const isSelected = date.getHours() === h;
                return (
                  <TouchableOpacity
                    key={h}
                    style={[styles.timeChip, isSelected && styles.timeChipActive]}
                    onPress={() => setHour(h)}
                  >
                    <Text style={[styles.timeChipText, isSelected && styles.timeChipTextActive]}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>العنوان</Text>
            <TextInput
              style={styles.addressInput}
              value={address}
              onChangeText={setAddress}
              placeholder="مثال: شقة 5ب، برج 3، مدينة نصر"
              placeholderTextColor={COLORS.gray400}
              multiline
              numberOfLines={2}
              textAlign="right"
              textAlignVertical="top"
            />

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>ملاحظات (اختياري)</Text>
            <TextInput
              style={styles.addressInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="صف المشكلة أو أي تفاصيل مفيدة..."
              placeholderTextColor={COLORS.gray400}
              multiline
              numberOfLines={3}
              textAlign="right"
              textAlignVertical="top"
            />
          </View>
        )}

        {/* ── STEP 3: Payment + Summary ── */}
        {step === 3 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>طريقة الدفع</Text>
            <View style={styles.paymentRow}>
              {[
                { key: 'cash', icon: '💵', label: 'كاش' },
                { key: 'online', icon: '💳', label: 'أونلاين' },
              ].map((m) => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.paymentCard, payment === m.key && styles.paymentCardActive]}
                  onPress={() => setPayment(m.key)}
                >
                  <Text style={{ fontSize: 28 }}>{m.icon}</Text>
                  <Text style={[styles.paymentLabel, payment === m.key && styles.paymentLabelActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Summary */}
            <View style={styles.summary}>
              <Text style={styles.sectionTitle}>ملخص الطلب</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>الخدمة</Text>
                <Text style={styles.summaryVal}>{selectedService?.name_ar || 'خدمة عامة'}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>الموعد</Text>
                <Text style={styles.summaryVal}>
                  {date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}
                  {'  '}
                  {date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>العنوان</Text>
                <Text style={styles.summaryVal} numberOfLines={1}>{address}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>تكلفة الخدمة</Text>
                <Text style={styles.summaryVal}>{servicePrice} جنيه</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>رسوم المنصة</Text>
                <Text style={styles.summaryVal}>{platformFee} جنيه</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>الإجمالي</Text>
                <Text style={styles.totalVal}>{total} جنيه</Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        {step < 3 ? (
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(s => s + 1)}>
            <Text style={styles.nextBtnText}>التالي ←</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, submitting && { opacity: 0.6 }]}
            onPress={handleConfirm}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.nextBtnText}>تأكيد الحجز</Text>
            }
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  stepsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, paddingHorizontal: 60,
  },
  stepDot: {
    width: 30, height: 30, borderRadius: 15,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: 12, color: COLORS.gray400, fontWeight: '600' },
  stepNumActive: { color: '#fff' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 6 },
  stepLineActive: { backgroundColor: COLORS.primary },
  workerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: 16, marginBottom: 4,
    padding: 12, backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd, ...SHADOWS.sm,
  },
  workerAvatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 14, fontWeight: '700', color: '#185FA5' },
  workerName: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  workerCat: { fontSize: SIZES.small, color: COLORS.gray500, marginTop: 2 },
  scroll: { flex: 1 },
  section: { padding: 16 },
  sectionTitle: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray800, marginBottom: 12 },
  serviceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: SIZES.radiusMd, borderWidth: 1.5,
    borderColor: COLORS.border, backgroundColor: COLORS.surface, marginBottom: 10,
  },
  serviceCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  serviceName: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  serviceHours: { fontSize: SIZES.small, color: COLORS.gray400, marginTop: 2 },
  servicePrice: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.primary },
  dateRow: { flexDirection: 'row', gap: 8 },
  dateChip: {
    flex: 1, alignItems: 'center', paddingVertical: 10,
    borderRadius: SIZES.radiusMd, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  dateChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dateChipDay: { fontSize: 10, color: COLORS.gray400 },
  dateChipNum: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray700, marginTop: 2 },
  dateChipTextActive: { color: '#fff' },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip: {
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: SIZES.radiusFull, borderWidth: 1,
    borderColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  timeChipActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  timeChipText: { fontSize: SIZES.small, color: COLORS.gray600, fontWeight: '500' },
  timeChipTextActive: { color: '#fff' },
  addressInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: SIZES.radiusMd,
    padding: 12, fontSize: SIZES.body, color: COLORS.gray800,
    backgroundColor: COLORS.surface, minHeight: 70,
  },
  paymentRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  paymentCard: {
    flex: 1, alignItems: 'center', gap: 8, padding: 18,
    borderRadius: SIZES.radiusLg, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  paymentCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  paymentLabel: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray600 },
  paymentLabelActive: { color: COLORS.primary },
  summary: { backgroundColor: COLORS.surface, borderRadius: SIZES.radiusLg, padding: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryKey: { fontSize: SIZES.body, color: COLORS.gray500 },
  summaryVal: { fontSize: SIZES.body, color: COLORS.gray700, flex: 1, textAlign: 'left', marginLeft: 12 },
  summaryDivider: { height: 0.5, backgroundColor: COLORS.border, marginVertical: 10 },
  totalLabel: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  totalVal: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.primary },
  bottomBar: {
    padding: 16, paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    backgroundColor: COLORS.surface, borderTopWidth: 0.5, borderColor: COLORS.border,
  },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg,
    paddingVertical: 16, alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontSize: SIZES.body, fontWeight: '700' },
});
