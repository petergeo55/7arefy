// src/screens/Customer/ReviewScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { submitReview } from '../../store/slices/bookingsSlice';
import { COLORS, SIZES } from '../../constants/theme';

export default function ReviewScreen({ navigation, route }) {
  const { booking } = route.params;
  const dispatch = useDispatch();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const QUICK_TAGS = ['محترف جداً', 'وصل في الوقت', 'عمل ممتاز', 'سعر مناسب', 'ودود'];
  const [selectedTags, setSelectedTags] = useState([]);

  const toggleTag = (t) => setSelectedTags(prev =>
    prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
  );

  const handleSubmit = async () => {
    if (!rating) { Alert.alert('خطأ', 'يرجى اختيار تقييم'); return; }
    setSubmitting(true);
    const fullComment = [...selectedTags, comment].filter(Boolean).join('. ');
    const result = await dispatch(submitReview({ booking_id: booking.id, rating, comment: fullComment }));
    setSubmitting(false);
    if (submitReview.fulfilled.match(result)) {
      Alert.alert('شكراً!', 'تم إرسال تقييمك بنجاح', [{ text: 'حسناً', onPress: () => navigation.goBack() }]);
    } else {
      Alert.alert('خطأ', 'فشل إرسال التقييم');
    }
  };

  const LABELS = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز!'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.title}>تقييم الحرفي</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.body}>
        <View style={styles.workerInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{booking.worker?.name?.substring(0, 2).toUpperCase()}</Text>
          </View>
          <Text style={styles.workerName}>{booking.worker?.name_ar || booking.worker?.name}</Text>
        </View>

        <Text style={styles.prompt}>كيف كانت تجربتك؟</Text>
        <View style={styles.starsRow}>
          {[1,2,3,4,5].map(s => (
            <TouchableOpacity key={s} onPress={() => setRating(s)}>
              <Ionicons name={s <= rating ? 'star' : 'star-outline'} size={46} color={s <= rating ? '#EF9F27' : COLORS.border} />
            </TouchableOpacity>
          ))}
        </View>
        {rating > 0 && <Text style={styles.ratingLabel}>{LABELS[rating]}</Text>}

        <View style={styles.tagsWrap}>
          {QUICK_TAGS.map(tag => (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]}
              onPress={() => toggleTag(tag)}
            >
              <Text style={[styles.tagText, selectedTags.includes(tag) && styles.tagTextActive]}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          value={comment}
          onChangeText={setComment}
          placeholder="اكتب تعليقك هنا... (اختياري)"
          placeholderTextColor={COLORS.gray400}
          multiline numberOfLines={4}
          textAlign="right" textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitBtn, (!rating || submitting) && { opacity: 0.5 }]}
          onPress={handleSubmit} disabled={!rating || submitting}
        >
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>إرسال التقييم</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, backgroundColor: COLORS.surface, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  title: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  body: { flex: 1, padding: 24, alignItems: 'center', gap: 20 },
  workerInfo: { alignItems: 'center', gap: 10 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 22, fontWeight: '700', color: '#185FA5' },
  workerName: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.gray800 },
  prompt: { fontSize: SIZES.body, color: COLORS.gray500 },
  starsRow: { flexDirection: 'row', gap: 6 },
  ratingLabel: { fontSize: SIZES.subtitle, fontWeight: '700', color: '#EF9F27' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  tagActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tagText: { fontSize: SIZES.small, color: COLORS.gray600, fontWeight: '500' },
  tagTextActive: { color: '#fff' },
  input: {
    width: '100%', borderWidth: 1, borderColor: COLORS.border, borderRadius: SIZES.radiusMd,
    padding: 12, fontSize: SIZES.body, color: COLORS.gray800, minHeight: 90,
  },
  submitBtn: { width: '100%', backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg, paddingVertical: 16, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: SIZES.body, fontWeight: '700' },
});
