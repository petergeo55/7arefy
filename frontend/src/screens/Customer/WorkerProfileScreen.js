// src/screens/Customer/WorkerProfileScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, ActivityIndicator, FlatList, Share, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import { fetchWorkerById } from '../../store/slices/workersSlice';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';
import { api } from '../../services/api';

const TABS = ['about', 'services', 'reviews'];

export default function WorkerProfileScreen({ navigation, route }) {
  const { workerId } = route.params;
  const dispatch = useDispatch();
  const { selectedWorker, selectedLoading } = useSelector((s) => s.workers);
  const { user: currentUser } = useSelector((s) => s.auth);
  const [activeTab, setActiveTab] = useState('about');
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    dispatch(fetchWorkerById(workerId));
    loadReviews();
  }, [workerId]);

  const loadReviews = async () => {
    try {
      const res = await api.get(`/reviews/worker/${workerId}`);
      setReviews(res.data.data.reviews);
    } catch { /* ignore */ }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${selectedWorker?.name} on 7arefy! ${selectedWorker?.workerProfile?.avg_rating}⭐ rated ${selectedWorker?.workerProfile?.category?.name} in Cairo.`,
        title: '7arefy حرفي',
      });
    } catch { /* ignore */ }
  };

  const handleChat = async () => {
    try {
      const res = await api.post('/chat/conversations', { other_user_id: workerId });
      navigation.navigate('Chat', {
        conversationId: res.data.data.conversation.id,
        worker: selectedWorker,
      });
    } catch {
      Alert.alert(t('error'), t('error'));
    }
  };

  const handleBook = () => {
    navigation.navigate('Booking', { worker: selectedWorker });
  };

  if (selectedLoading || !selectedWorker) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const profile = selectedWorker.workerProfile || {};
  const rating = parseFloat(profile.avg_rating || 0).toFixed(1);
  const isAvailable = profile.is_available;
  const rtl = isRTL();

  return (
    <View style={styles.container}>
      {/* Hero Header */}
      <View style={styles.hero}>
        <SafeAreaView edges={['top']}>
          <View style={[styles.heroActions, rtl && styles.rtlRow]}>
            <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.goBack()}>
              <Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={22} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.heroBtn} onPress={handleShare}>
              <Ionicons name="share-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Avatar + Identity */}
      <View style={styles.identitySection}>
        <View style={styles.avatarWrapper}>
          {selectedWorker.avatar_url ? (
            <Image source={{ uri: selectedWorker.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitials}>
                {selectedWorker.name?.substring(0, 2).toUpperCase()}
              </Text>
            </View>
          )}
          {isAvailable && <View style={styles.onlineDot} />}
        </View>

        <View style={styles.identityInfo}>
          <View style={[styles.nameRow, rtl && styles.rtlRow]}>
            <Text style={styles.workerName}>{rtl ? selectedWorker.name_ar : selectedWorker.name}</Text>
            {profile.is_top_worker && (
              <View style={styles.topBadge}>
                <Text style={styles.topBadgeText}>⭐ {t('topWorker')}</Text>
              </View>
            )}
          </View>
          <Text style={styles.workerCategory}>
            {profile.category?.icon} {rtl ? profile.category?.name_ar : profile.category?.name}
            {selectedWorker.city ? ` · ${selectedWorker.city}` : ''}
          </Text>
          <View style={[styles.ratingRow, rtl && styles.rtlRow]}>
            {[1,2,3,4,5].map(i => (
              <Ionicons
                key={i}
                name={i <= Math.round(parseFloat(rating)) ? 'star' : 'star-outline'}
                size={14}
                color={COLORS.star}
              />
            ))}
            <Text style={styles.ratingText}>{rating} ({profile.total_reviews || 0})</Text>
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{rating}</Text>
          <Text style={styles.statLabel}>{t('rating')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.completed_jobs || 0}</Text>
          <Text style={styles.statLabel}>{t('jobsDone')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.years_experience || 0}</Text>
          <Text style={styles.statLabel}>{t('yearsExp')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.response_time_minutes || '—'}</Text>
          <Text style={styles.statLabel}>{t('minutes')}</Text>
        </View>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {t(tab)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {activeTab === 'about' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('about')}</Text>
            <Text style={styles.bioText}>
              {rtl ? (profile.bio_ar || profile.bio) : (profile.bio || profile.bio_ar) || 'No bio available.'}
            </Text>

            {profile.certifications?.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>Certifications</Text>
                {profile.certifications.map((cert, i) => (
                  <View key={i} style={[styles.certRow, rtl && styles.rtlRow]}>
                    <Ionicons name="ribbon-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.certText}>{cert}</Text>
                  </View>
                ))}
              </>
            )}

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.infoText}>{selectedWorker.city || 'Cairo'}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.infoText}>{t('responseTime')}: {profile.response_time_minutes || '—'} {t('minutes')}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="map-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.infoText}>Serves within {profile.service_radius_km || 20} km</Text>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'services' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('services')}</Text>
            {profile.services?.length > 0 ? profile.services.map(svc => (
              <View key={svc.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{rtl ? svc.name_ar : svc.name}</Text>
                  {svc.description && (
                    <Text style={styles.serviceDesc}>{svc.description}</Text>
                  )}
                  {svc.estimated_hours && (
                    <Text style={styles.serviceTime}>⏱ ~{svc.estimated_hours}h estimated</Text>
                  )}
                </View>
                <View style={styles.servicePrice}>
                  <Text style={styles.servicePriceValue}>{svc.price} {t('egp')}</Text>
                  <Text style={styles.servicePriceType}>
                    {svc.price_type === 'hourly' ? '/hr' : svc.price_type === 'fixed' ? ' flat' : ''}
                  </Text>
                </View>
              </View>
            )) : (
              <Text style={styles.emptyText}>No services listed</Text>
            )}
          </View>
        )}

        {activeTab === 'reviews' && (
          <View style={styles.section}>
            <View style={[styles.ratingOverview, rtl && styles.rtlRow]}>
              <View style={styles.ratingBig}>
                <Text style={styles.ratingBigNum}>{rating}</Text>
                <View style={[styles.starsRow, rtl && styles.rtlRow]}>
                  {[1,2,3,4,5].map(i => (
                    <Ionicons key={i} name="star" size={18} color={COLORS.star} />
                  ))}
                </View>
                <Text style={styles.ratingTotal}>{profile.total_reviews || 0} reviews</Text>
              </View>
            </View>

            {reviews.length > 0 ? reviews.map(review => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={[styles.reviewHeader, rtl && styles.rtlRow]}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>
                      {review.customer?.name?.substring(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewerName}>{review.customer?.name}</Text>
                    <View style={[styles.starsRow, rtl && styles.rtlRow]}>
                      {[1,2,3,4,5].map(i => (
                        <Ionicons
                          key={i}
                          name={i <= review.rating ? 'star' : 'star-outline'}
                          size={12}
                          color={COLORS.star}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>
                    {new Date(review.created_at).toLocaleDateString('en-EG', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                {review.comment && <Text style={styles.reviewText}>{review.comment}</Text>}
              </View>
            )) : (
              <Text style={styles.emptyText}>{t('noReviews')}</Text>
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.chatBtn} onPress={handleChat}>
          <Ionicons name="chatbubble-outline" size={20} color={COLORS.primary} />
          <Text style={styles.chatBtnText}>{t('sendMessage')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bookBtn} onPress={handleBook} disabled={!isAvailable}>
          <Text style={styles.bookBtnText}>
            {isAvailable ? t('bookNow') : t('busy')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: {
    height: 160,
    backgroundColor: COLORS.secondary,
    backgroundGradient: COLORS.primary,
  },
  heroActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  heroBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  identitySection: {
    flexDirection: 'row',
    padding: SPACING.lg,
    marginTop: -44,
    alignItems: 'flex-end',
  },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: COLORS.white },
  avatarFallback: { backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 24, fontWeight: '600', color: COLORS.info },
  onlineDot: {
    position: 'absolute', bottom: 4, right: 4,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: COLORS.success, borderWidth: 2, borderColor: COLORS.white,
  },
  identityInfo: { flex: 1, marginLeft: SPACING.md, paddingBottom: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  workerName: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.text },
  topBadge: {
    backgroundColor: COLORS.warningLight, paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: RADIUS.round,
  },
  topBadgeText: { fontSize: 11, color: COLORS.warning, fontWeight: FONTS.weights.medium },
  workerCategory: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  ratingText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginLeft: 4 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  statDivider: { width: 0.5, backgroundColor: COLORS.border, marginVertical: 4 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 0.5, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: SPACING.md, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderColor: COLORS.primary },
  tabText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium },
  activeTabText: { color: COLORS.primary },
  content: { flex: 1 },
  section: { padding: SPACING.lg },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text, marginBottom: SPACING.md },
  bioText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, lineHeight: 22 },
  certRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  certText: { fontSize: FONTS.sizes.md, color: COLORS.text },
  infoGrid: { marginTop: SPACING.lg, gap: 10 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  serviceCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm,
  },
  serviceInfo: { flex: 1, marginRight: SPACING.md },
  serviceName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  serviceDesc: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  serviceTime: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, marginTop: 2 },
  servicePrice: { alignItems: 'flex-end' },
  servicePriceValue: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.primary },
  servicePriceType: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  ratingOverview: { flexDirection: 'row', marginBottom: SPACING.lg },
  ratingBig: { alignItems: 'center' },
  ratingBigNum: { fontSize: 40, fontWeight: FONTS.weights.bold, color: COLORS.text },
  starsRow: { flexDirection: 'row', gap: 2 },
  ratingTotal: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  reviewCard: {
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: SPACING.sm },
  reviewAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  reviewAvatarText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.info },
  reviewerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  reviewDate: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  reviewText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, paddingVertical: SPACING.xxl },
  rtlRow: { flexDirection: 'row-reverse' },
  bottomActions: {
    flexDirection: 'row', gap: SPACING.md,
    padding: SPACING.lg, paddingBottom: SPACING.xl,
    borderTopWidth: 0.5, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  chatBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: SPACING.md,
  },
  chatBtnText: { color: COLORS.primary, fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium },
  bookBtn: {
    flex: 2, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.md,
  },
  bookBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium },
});
