// src/components/worker/FilterModal.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, TextInput, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

const RATING_OPTIONS = [
  { label: 'الكل', value: 0 },
  { label: '4+ ⭐', value: 4 },
  { label: '4.5+ ⭐', value: 4.5 },
];

const AVAILABILITY_OPTIONS = [
  { label: 'الكل', value: undefined },
  { label: 'متاح الآن', value: true },
];

const PRICE_OPTIONS = [
  { label: 'الكل', min: undefined, max: undefined },
  { label: 'أقل من 150', min: undefined, max: 150 },
  { label: '150 - 300', min: 150, max: 300 },
  { label: 'أكثر من 300', min: 300, max: undefined },
];

export default function FilterModal({ visible, onClose, onApply }) {
  const [minRating, setMinRating] = useState(0);
  const [isAvailable, setIsAvailable] = useState(undefined);
  const [priceRange, setPriceRange] = useState({ min: undefined, max: undefined });
  const [maxDistance, setMaxDistance] = useState(20);

  const handleReset = () => {
    setMinRating(0);
    setIsAvailable(undefined);
    setPriceRange({ min: undefined, max: undefined });
    setMaxDistance(20);
  };

  const handleApply = () => {
    onApply({
      min_rating: minRating || undefined,
      is_available: isAvailable,
      min_price: priceRange.min,
      max_price: priceRange.max,
      radius: maxDistance,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

      <View style={styles.sheet}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>تصفية النتائج</Text>
          <TouchableOpacity onPress={handleReset}>
            <Text style={styles.resetText}>إعادة ضبط</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
          {/* Rating */}
          <Text style={styles.sectionLabel}>الحد الأدنى للتقييم</Text>
          <View style={styles.optionsRow}>
            {RATING_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.optChip, minRating === opt.value && styles.optChipActive]}
                onPress={() => setMinRating(opt.value)}
              >
                <Text style={[styles.optChipText, minRating === opt.value && styles.optChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Availability */}
          <Text style={styles.sectionLabel}>الحالة</Text>
          <View style={styles.optionsRow}>
            {AVAILABILITY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={String(opt.value)}
                style={[styles.optChip, isAvailable === opt.value && styles.optChipActive]}
                onPress={() => setIsAvailable(opt.value)}
              >
                <Text style={[styles.optChipText, isAvailable === opt.value && styles.optChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Price range */}
          <Text style={styles.sectionLabel}>نطاق السعر (جنيه/ساعة)</Text>
          <View style={styles.optionsRow}>
            {PRICE_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.label}
                style={[
                  styles.optChip,
                  priceRange.min === opt.min && priceRange.max === opt.max && styles.optChipActive,
                ]}
                onPress={() => setPriceRange({ min: opt.min, max: opt.max })}
              >
                <Text style={[
                  styles.optChipText,
                  priceRange.min === opt.min && priceRange.max === opt.max && styles.optChipTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Distance */}
          <Text style={styles.sectionLabel}>أقصى مسافة: {maxDistance} كم</Text>
          <View style={styles.distanceRow}>
            {[5, 10, 20, 50].map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.optChip, maxDistance === d && styles.optChipActive]}
                onPress={() => setMaxDistance(d)}
              >
                <Text style={[styles.optChipText, maxDistance === d && styles.optChipTextActive]}>
                  {d} كم
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Apply button */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyBtnText}>تطبيق الفلاتر</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '75%',
    ...SHADOWS.lg,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: COLORS.gray200,
    alignSelf: 'center', marginTop: 10, marginBottom: 4,
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  title: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  resetText: { fontSize: SIZES.body, color: COLORS.primary, fontWeight: '500' },
  body: { paddingHorizontal: 20, paddingTop: 16 },
  sectionLabel: {
    fontSize: SIZES.small, fontWeight: '600', color: COLORS.gray600,
    marginBottom: 10, marginTop: 16,
  },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  distanceRow: { flexDirection: 'row', gap: 8 },
  optChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: SIZES.radiusFull,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  optChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  optChipText: { fontSize: SIZES.small, color: COLORS.gray600, fontWeight: '500' },
  optChipTextActive: { color: '#fff' },
  footer: {
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    borderTopWidth: 0.5, borderColor: COLORS.border,
  },
  applyBtn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg,
    paddingVertical: 15, alignItems: 'center',
  },
  applyBtnText: { color: '#fff', fontSize: SIZES.body, fontWeight: '700' },
});
