// src/screens/Customer/BookingScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useDispatch } from 'react-redux';
import Toast from 'react-native-toast-message';

import { createBooking } from '../../store/slices/bookingSlice';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

const PAYMENT_METHODS = ['cash', 'online'];

export default function BookingScreen({ navigation, route }) {
  const { worker } = route.params;
  const dispatch = useDispatch();
  const rtl = isRTL();

  const profile = worker?.workerProfile || {};
  const services = profile.services || [];

  const [selectedService, setSelectedService] = useState(services[0] || null);
  const [selectedDate, setSelectedDate] = useState(new Date(Date.now() + 3600000));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=service, 2=details, 3=confirm

  const estimatedHours = selectedService?.estimated_hours || 1;
  const servicePrice = selectedService ? parseFloat(selectedService.price) * estimatedHours : 0;
  const platformFee = 15;
  const total = servicePrice + platformFee;

  const handleDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      const newDate = new Date(selectedDate);
      newDate.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setSelectedDate(newDate);
    }
  };

  const handleTimeChange = (event, time) => {
    setShowTimePicker(false);
    if (time) {
      const newDate = new Date(selectedDate);
      newDate.setHours(time.getHours(), time.getMinutes());
      setSelectedDate(newDate);
    }
  };

  const handleConfirm = async () => {
    if (!address.trim()) {
      Toast.show({ type: 'error', text1: 'Address required', text2: 'Please enter your address' });
      return;
    }
    setLoading(true);
    try {
      await dispatch(createBooking({
        worker_id: worker.id,
        worker_service_id: selectedService?.id,
        scheduled_at: selectedDate.toISOString(),
        address,
        description,
        payment_method: paymentMethod,
        estimated_price: servicePrice,
      })).unwrap();

      navigation.replace('BookingSuccess', { worker, scheduledAt: selectedDate });
    } catch (error) {
      Toast.show({ type: 'error', text1: t('error'), text2: error?.message || t('error') });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) =>
    date.toLocaleDateString(rtl ? 'ar-EG' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const formatTime = (date) =>
    date.toLocaleTimeString(rtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, rtl && styles.rtlRow]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('booking')}</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <View style={[styles.stepDot, step >= s && styles.stepDotActive]}>
              {step > s ? (
                <Ionicons name="checkmark" size={12} color={COLORS.white} />
              ) : (
                <Text style={[styles.stepNum, step >= s && styles.stepNumActive]}>{s}</Text>
              )}
            </View>
            {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
          </React.Fragment>
        ))}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Worker mini card */}
          <View style={styles.workerCard}>
            <View style={styles.workerAvatar}>
              <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.workerName}>{rtl ? worker?.name_ar : worker?.name}</Text>
              <Text style={styles.workerCategory}>
                {profile.category?.icon} {rtl ? profile.category?.name_ar : profile.category?.name}
                {'  '}
                <Text style={{ color: COLORS.success }}>● {t('available')}</Text>
              </Text>
            </View>
          </View>

          {/* STEP 1: Service Selection */}
          {step >= 1 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('selectService')}</Text>
              {services.length > 0 ? services.map(svc => (
                <TouchableOpacity
                  key={svc.id}
                  style={[styles.serviceOption, selectedService?.id === svc.id && styles.serviceOptionSelected]}
                  onPress={() => setSelectedService(svc)}
                >
                  <View style={styles.serviceOptionLeft}>
                    <View style={[styles.radio, selectedService?.id === svc.id && styles.radioSelected]}>
                      {selectedService?.id === svc.id && <View style={styles.radioDot} />}
                    </View>
                    <View>
                      <Text style={styles.serviceName}>{rtl ? svc.name_ar : svc.name}</Text>
                      {svc.estimated_hours && (
                        <Text style={styles.serviceHours}>~{svc.estimated_hours}h</Text>
                      )}
                    </View>
                  </View>
                  <Text style={styles.servicePrice}>
                    {svc.price} {t('egp')}{svc.price_type === 'hourly' ? '/hr' : ''}
                  </Text>
                </TouchableOpacity>
              )) : (
                <View style={styles.serviceOption}>
                  <Text style={styles.serviceName}>General Service</Text>
                  <Text style={styles.servicePrice}>{profile.hourly_rate || '—'} {t('egp')}/hr</Text>
                </View>
              )}
            </View>
          )}

          {/* STEP 2: Date, Time, Address */}
          {step >= 2 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('dateTime')}</Text>
              <View style={styles.dateTimeRow}>
                <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
                  <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.dateBtnText}>{formatDate(selectedDate)}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTimePicker(true)}>
                  <Ionicons name="time-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.dateBtnText}>{formatTime(selectedDate)}</Text>
                </TouchableOpacity>
              </View>

              {showDatePicker && (
                <DateTimePicker value={selectedDate} mode="date" minimumDate={new Date()} onChange={handleDateChange} />
              )}
              {showTimePicker && (
                <DateTimePicker value={selectedDate} mode="time" onChange={handleTimeChange} />
              )}

              <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>{t('location')}</Text>
              <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder={t('enterAddress')}
                placeholderTextColor={COLORS.textTertiary}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={2}
                textAlign={rtl ? 'right' : 'left'}
              />

              <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>Job Description</Text>
              <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder="Describe what you need (optional)..."
                placeholderTextColor={COLORS.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlign={rtl ? 'right' : 'left'}
              />
            </View>
          )}

          {/* STEP 3: Payment + Summary */}
          {step >= 3 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('paymentMethod')}</Text>
              <View style={styles.paymentRow}>
                {PAYMENT_METHODS.map(method => (
                  <TouchableOpacity
                    key={method}
                    style={[styles.paymentOption, paymentMethod === method && styles.paymentOptionSelected]}
                    onPress={() => setPaymentMethod(method)}
                  >
                    <Ionicons
                      name={method === 'cash' ? 'cash-outline' : 'card-outline'}
                      size={22}
                      color={paymentMethod === method ? COLORS.primary : COLORS.textSecondary}
                    />
                    <Text style={[styles.paymentLabel, paymentMethod === method && styles.paymentLabelSelected]}>
                      {t(method)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Order Summary */}
              <View style={styles.summary}>
                <Text style={styles.sectionTitle}>{t('orderSummary')}</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{t('selectService')}</Text>
                  <Text style={styles.summaryVal}>{rtl ? selectedService?.name_ar : selectedService?.name || 'General'}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{t('dateTime')}</Text>
                  <Text style={styles.summaryVal}>{formatDate(selectedDate)} {formatTime(selectedDate)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{t('estimatedTime')}</Text>
                  <Text style={styles.summaryVal}>{estimatedHours}h</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{t('serviceFee')}</Text>
                  <Text style={styles.summaryVal}>{servicePrice} {t('egp')}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{t('platformFee')}</Text>
                  <Text style={styles.summaryVal}>{platformFee} {t('egp')}</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryTotal}>{t('total')}</Text>
                  <Text style={styles.summaryTotalVal}>{total} {t('egp')}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        {step < 3 ? (
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => setStep(s => Math.min(s + 1, 3))}
          >
            <Text style={styles.nextBtnText}>{t('next')} →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, loading && styles.nextBtnDisabled]}
            onPress={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.nextBtnText}>{t('confirmBooking')}</Text>
            )}
          </TouchableOpacity>
        )}
        {step > 1 && (
          <TouchableOpacity style={styles.prevBtn} onPress={() => setStep(s => s - 1)}>
            <Text style={styles.prevBtnText}>{t('back')}</Text>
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
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  stepIndicator: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xxxl,
  },
  stepDot: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white,
  },
  stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: 12, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium },
  stepNumActive: { color: COLORS.white },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 4 },
  stepLineActive: { backgroundColor: COLORS.primary },
  scroll: { flex: 1 },
  workerCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    margin: SPACING.lg, padding: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.lg,
  },
  workerAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 15, fontWeight: FONTS.weights.medium, color: COLORS.info },
  workerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  workerCategory: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  section: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text, marginBottom: SPACING.md },
  serviceOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.border,
    marginBottom: SPACING.sm, backgroundColor: COLORS.white,
  },
  serviceOptionSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  serviceOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  serviceName: { fontSize: FONTS.sizes.md, color: COLORS.text, fontWeight: FONTS.weights.medium },
  serviceHours: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  servicePrice: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.primary },
  dateTimeRow: { flexDirection: 'row', gap: SPACING.md },
  dateBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.md, padding: SPACING.md,
  },
  dateBtnText: { fontSize: FONTS.sizes.sm, color: COLORS.text, flex: 1 },
  input: {
    borderWidth: 0.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md, color: COLORS.text, backgroundColor: COLORS.white,
  },
  addressInput: { textAlignVertical: 'top', minHeight: 70 },
  paymentRow: { flexDirection: 'row', gap: SPACING.md },
  paymentOption: {
    flex: 1, alignItems: 'center', gap: 8, padding: SPACING.md,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border,
  },
  paymentOptionSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  paymentLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium },
  paymentLabelSelected: { color: COLORS.primary },
  summary: { marginTop: SPACING.lg, backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.lg, padding: SPACING.lg },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  summaryKey: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  summaryVal: { fontSize: FONTS.sizes.sm, color: COLORS.text },
  summaryDivider: { height: 0.5, backgroundColor: COLORS.border, marginVertical: SPACING.sm },
  summaryTotal: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  summaryTotalVal: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.primary },
  bottomBar: {
    padding: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.sm,
    borderTopWidth: 0.5, borderColor: COLORS.border, backgroundColor: COLORS.white,
  },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg, alignItems: 'center',
  },
  nextBtnDisabled: { opacity: 0.6 },
  nextBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium },
  prevBtn: { alignItems: 'center', paddingVertical: SPACING.sm },
  prevBtnText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.md },
});
