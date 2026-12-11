// src/screens/Customer/RateWorkerScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';

import api from '../../services/api';
import { updateBookingInList } from '../../store/slices/bookingSlice';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

const QUICK_COMMENTS = [
  { key: 'professional', en: 'Very professional', ar: 'محترف جداً' },
  { key: 'ontime', en: 'Arrived on time', ar: 'وصل في الوقت المحدد' },
  { key: 'quality', en: 'Great quality work', ar: 'عمل ممتاز الجودة' },
  { key: 'price', en: 'Fair pricing', ar: 'سعر مناسب' },
  { key: 'friendly', en: 'Friendly & polite', ar: 'ودود ومؤدب' },
  { key: 'clean', en: 'Clean & tidy', ar: 'نظيف ومرتب' },
];

export default function RateWorkerScreen({ navigation, route }) {
  const { booking } = route.params;
  const dispatch = useDispatch();
  const rtl = isRTL();
  const worker = booking.worker;

  const [rating, setRating]       = useState(0);
  const [hovered, setHovered]     = useState(0);
  const [comment, setComment]     = useState('');
  const [selected, setSelected]   = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleTag = (key) => {
    setSelected(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const buildComment = () => {
    const tags = selected.map(k => {
      const t = QUICK_COMMENTS.find(q => q.key === k);
      return rtl ? t?.ar : t?.en;
    }).join('. ');
    return comment.trim() ? `${tags}. ${comment}`.trim() : tags;
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Toast.show({ type: 'error', text1: 'Rating required', text2: 'Please select a star rating' });
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        booking_id: booking.id,
        rating,
        comment: buildComment(),
      });
      dispatch(updateBookingInList({ id: booking.id, is_rated: true }));
      Toast.show({ type: 'success', text1: 'Review submitted!', text2: 'Thank you for your feedback.' });
      navigation.goBack();
    } catch (err) {
      Toast.show({ type: 'error', text1: t('error'), text2: err?.message || t('error') });
    } finally {
      setSubmitting(false);
    }
  };

  const displayStar = hovered || rating;
  const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent!'];
  const RATING_LABELS_AR = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز!'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('rateWorker')}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Worker info */}
        <View style={styles.workerCard}>
          <View style={styles.workerAvatar}>
            <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.workerName}>{rtl ? worker?.name_ar : worker?.name}</Text>
            <Text style={styles.workerCat}>Order #{booking.booking_number}</Text>
          </View>
        </View>

        {/* Stars */}
        <View style={styles.starsSection}>
          <Text style={styles.starsPrompt}>How was your experience?</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(star => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                onPressIn={() => setHovered(star)}
                onPressOut={() => setHovered(0)}
                style={styles.starBtn}
              >
                <Ionicons
                  name={star <= displayStar ? 'star' : 'star-outline'}
                  size={44}
                  color={star <= displayStar ? COLORS.star : COLORS.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={styles.ratingLabel}>{rtl ? RATING_LABELS_AR[rating] : RATING_LABELS[rating]}</Text>
          )}
        </View>

        {/* Quick tags */}
        <Text style={styles.sectionLabel}>Quick feedback (optional)</Text>
        <View style={styles.tagsWrap}>
          {QUICK_COMMENTS.map(q => (
            <TouchableOpacity
              key={q.key}
              style={[styles.tag, selected.includes(q.key) && styles.tagActive]}
              onPress={() => toggleTag(q.key)}
            >
              <Text style={[styles.tagText, selected.includes(q.key) && styles.tagTextActive]}>
                {rtl ? q.ar : q.en}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Comment */}
        <Text style={styles.sectionLabel}>{t('writeReview')}</Text>
        <TextInput
          style={styles.commentInput}
          placeholder={rtl ? 'اكتب تعليقك هنا...' : 'Write your comment here...'}
          placeholderTextColor={COLORS.textTertiary}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          maxLength={500}
          textAlignVertical="top"
          textAlign={rtl ? 'right' : 'left'}
        />
        <Text style={styles.charCount}>{comment.length}/500</Text>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, (rating === 0 || submitting) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={rating === 0 || submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitBtnText}>{t('submitReview')}</Text>
          )}
        </TouchableOpacity>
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
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.lg, gap: SPACING.lg },
  workerCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.lg, padding: SPACING.md,
  },
  workerAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 16, fontWeight: FONTS.weights.medium, color: COLORS.info },
  workerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  workerCat: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  starsSection: { alignItems: 'center', paddingVertical: SPACING.lg },
  starsPrompt: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text, marginBottom: SPACING.lg, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: SPACING.sm },
  starBtn: { padding: SPACING.xs },
  ratingLabel: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.star, marginTop: SPACING.md },
  sectionLabel: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.text },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  tag: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.round, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  tagActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  tagText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  tagTextActive: { color: COLORS.primary, fontWeight: FONTS.weights.medium },
  commentInput: {
    borderWidth: 0.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.text,
    backgroundColor: COLORS.white, minHeight: 100,
  },
  charCount: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, textAlign: 'right' },
  footer: { padding: SPACING.lg, paddingBottom: SPACING.xl, borderTopWidth: 0.5, borderColor: COLORS.border },
  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg, alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium },
});
