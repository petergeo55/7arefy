// src/components/worker/WorkerCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
const { COLORS, SIZES, SHADOWS } = require('../../constants/theme');

function Stars({ rating, size = 13 }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <View style={{ flexDirection: 'row', gap: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= full ? 'star' : (i === full + 1 && half ? 'star-half' : 'star-outline')}
          size={size}
          color="#EF9F27"
        />
      ))}
    </View>
  );
}

function Badge({ label, color = COLORS.primary, bg = COLORS.primaryLight }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export default function WorkerCard({ worker, onPress, onBook, onChat, showDistance, showAIScore }) {
  const profile = worker.workerProfile || {};
  const category = profile.category || {};
  const isAvailable = profile.is_available;
  const isTopWorker = profile.is_top_worker;

  const initials = (worker.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const distanceText = worker.distance != null
    ? worker.distance < 1
      ? `${Math.round(worker.distance * 1000)} م`
      : `${worker.distance.toFixed(1)} كم`
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.95}>
      {/* Top row */}
      <View style={styles.topRow}>
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: category.color + '20' || COLORS.gray100 }]}>
          <Text style={[styles.initials, { color: category.color || COLORS.gray500 }]}>{initials}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {worker.name_ar || worker.name}
            </Text>
            {isTopWorker && (
              <View style={styles.topBadge}>
                <Text style={styles.topBadgeText}>⭐ Top</Text>
              </View>
            )}
          </View>
          <Text style={styles.category}>
            {category.icon} {category.name_ar || category.name}
            {worker.city ? ` · ${worker.city}` : ''}
          </Text>
          <View style={styles.ratingRow}>
            <Stars rating={parseFloat(profile.avg_rating) || 0} />
            <Text style={styles.ratingText}>
              {parseFloat(profile.avg_rating || 0).toFixed(1)}
            </Text>
            <Text style={styles.reviewCount}>({profile.total_reviews || 0})</Text>
            {showDistance && distanceText && (
              <>
                <Text style={styles.dot}>·</Text>
                <Ionicons name="location" size={12} color={COLORS.gray400} />
                <Text style={styles.distanceText}>{distanceText}</Text>
              </>
            )}
          </View>
        </View>

        {/* Price */}
        <View style={styles.priceCol}>
          {profile.hourly_rate && (
            <>
              <Text style={styles.price}>{Math.round(profile.hourly_rate)}</Text>
              <Text style={styles.priceUnit}>جنيه/ساعة</Text>
            </>
          )}
        </View>
      </View>

      {/* Badges row */}
      <View style={styles.badgesRow}>
        <Badge
          label={isAvailable ? '● متاح الآن' : '○ مشغول'}
          color={isAvailable ? COLORS.success : COLORS.warning}
          bg={isAvailable ? COLORS.successLight : COLORS.warningLight}
        />
        {profile.years_experience > 0 && (
          <Badge
            label={`${profile.years_experience} سنة خبرة`}
            color={COLORS.info}
            bg={COLORS.infoLight}
          />
        )}
        {profile.completed_jobs > 0 && (
          <Badge
            label={`${profile.completed_jobs} وظيفة`}
            color={COLORS.gray600}
            bg={COLORS.gray100}
          />
        )}
        {showAIScore && worker.aiScore != null && (
          <Badge
            label={`🤖 ${Math.round(worker.aiScore)}%`}
            color={COLORS.primaryDark}
            bg={COLORS.primaryLight}
          />
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.actionsRow}>
        {onChat && (
          <TouchableOpacity style={styles.chatBtn} onPress={onChat}>
            <Ionicons name="chatbubble-outline" size={16} color={COLORS.primary} />
            <Text style={styles.chatBtnText}>رسالة</Text>
          </TouchableOpacity>
        )}
        {onBook && (
          <TouchableOpacity
            style={[styles.bookBtn, !isAvailable && styles.bookBtnDisabled]}
            onPress={isAvailable ? onBook : undefined}
          >
            <Text style={styles.bookBtnText}>
              {isAvailable ? 'احجز الآن' : 'غير متاح'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  topRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 18, fontWeight: '700' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  name: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray800 },
  category: { fontSize: SIZES.small, color: COLORS.gray500, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  ratingText: { fontSize: SIZES.small, fontWeight: '600', color: COLORS.gray700 },
  reviewCount: { fontSize: SIZES.small, color: COLORS.gray400 },
  dot: { fontSize: 12, color: COLORS.gray400 },
  distanceText: { fontSize: SIZES.small, color: COLORS.gray400 },
  priceCol: { alignItems: 'flex-end', justifyContent: 'center', minWidth: 60 },
  price: { fontSize: SIZES.subtitle, fontWeight: '700', color: COLORS.primary },
  priceUnit: { fontSize: 10, color: COLORS.gray400, marginTop: 1 },
  topBadge: {
    backgroundColor: COLORS.warningLight, borderRadius: SIZES.radiusFull,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  topBadgeText: { fontSize: 10, fontWeight: '700', color: '#633806' },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: SIZES.radiusFull },
  badgeText: { fontSize: 11, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chatBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    paddingVertical: 9, borderRadius: SIZES.radiusMd,
    borderWidth: 1.5, borderColor: COLORS.primary,
  },
  chatBtnText: { fontSize: SIZES.small, fontWeight: '600', color: COLORS.primary },
  bookBtn: {
    flex: 2, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 9, borderRadius: SIZES.radiusMd,
    backgroundColor: COLORS.primary,
  },
  bookBtnDisabled: { backgroundColor: COLORS.gray300 },
  bookBtnText: { fontSize: SIZES.small, fontWeight: '700', color: '#fff' },
});
