// src/screens/Customer/BookingSuccessScreen.js
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

const STATUS_STEPS = ['pending', 'accepted', 'inProgress', 'completed'];

export default function BookingSuccessScreen({ navigation, route }) {
  const { worker, scheduledAt } = route.params;
  const rtl = isRTL();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  const date = new Date(scheduledAt);
  const formattedDate = date.toLocaleDateString(rtl ? 'ar-EG' : 'en-US', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
  const formattedTime = date.toLocaleTimeString(rtl ? 'ar-EG' : 'en-US', {
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Animated check */}
        <Animated.View style={[styles.checkCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Ionicons name="checkmark" size={48} color={COLORS.white} />
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
          <Text style={styles.title}>{t('bookingConfirmed')}</Text>
          <Text style={styles.subtitle}>
            {rtl ? worker?.name_ar : worker?.name} {rtl ? 'سيصل في' : 'will arrive at'}
          </Text>
          <Text style={styles.dateTime}>{formattedDate}</Text>
          <Text style={styles.time}>{formattedTime}</Text>
        </Animated.View>

        {/* Status tracker */}
        <View style={styles.tracker}>
          {STATUS_STEPS.map((step, i) => (
            <React.Fragment key={step}>
              <View style={styles.trackerStep}>
                <View style={[styles.trackerDot, i === 0 && styles.trackerDotActive]}>
                  {i === 0 ? (
                    <Ionicons name="time" size={14} color={COLORS.white} />
                  ) : (
                    <Text style={styles.trackerDotNum}>{i + 1}</Text>
                  )}
                </View>
                <Text style={[styles.trackerLabel, i === 0 && styles.trackerLabelActive]}>
                  {t(step)}
                </Text>
              </View>
              {i < STATUS_STEPS.length - 1 && <View style={styles.trackerLine} />}
            </React.Fragment>
          ))}
        </View>

        {/* Worker info */}
        <View style={styles.workerCard}>
          <View style={styles.workerAvatar}>
            <Text style={styles.workerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.workerName}>{rtl ? worker?.name_ar : worker?.name}</Text>
            <Text style={styles.workerCat}>
              {worker?.workerProfile?.category?.icon} {rtl ? worker?.workerProfile?.category?.name_ar : worker?.workerProfile?.category?.name}
            </Text>
          </View>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => navigation.navigate('Chat', { worker })}
          >
            <Ionicons name="chatbubble-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'MyBookings' })}
        >
          <Text style={styles.primaryBtnText}>View My Bookings</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'Home' })}
        >
          <Text style={styles.secondaryBtnText}>{t('home')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.xl },
  checkCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold, color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  dateTime: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text, marginTop: SPACING.sm, textAlign: 'center' },
  time: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.primary, textAlign: 'center' },
  tracker: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: SPACING.lg },
  trackerStep: { alignItems: 'center', gap: 4 },
  trackerDot: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  trackerDotActive: { backgroundColor: COLORS.warning, borderColor: COLORS.warning },
  trackerDotNum: { fontSize: 11, fontWeight: FONTS.weights.medium, color: COLORS.textSecondary },
  trackerLabel: { fontSize: 10, color: COLORS.textTertiary, textAlign: 'center', maxWidth: 50 },
  trackerLabelActive: { color: COLORS.warning, fontWeight: FONTS.weights.medium },
  trackerLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 4, marginBottom: 20 },
  workerCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.lg,
    padding: SPACING.md, width: '100%',
  },
  workerAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 15, fontWeight: FONTS.weights.medium, color: COLORS.info },
  workerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  workerCat: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  chatBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  actions: { padding: SPACING.xl, gap: SPACING.md },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg, alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium },
  secondaryBtn: { alignItems: 'center', paddingVertical: SPACING.sm },
  secondaryBtnText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
});
