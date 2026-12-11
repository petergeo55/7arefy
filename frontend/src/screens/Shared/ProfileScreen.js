// src/screens/Shared/ProfileScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Alert, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';

import { logoutUser } from '../../store/slices/authSlice';
import { setLanguage } from '../../store/slices/appSlice';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { t, isRTL, setLocale } from '../../utils/i18n';
import api from '../../services/api';

function SettingRow({ icon, label, value, onPress, rightEl, danger }) {
  const rtl = isRTL();
  return (
    <TouchableOpacity
      style={[styles.settingRow, rtl && styles.rtlRow]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons name={icon} size={18} color={danger ? COLORS.error : COLORS.primary} />
      </View>
      <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>{label}</Text>
      <View style={{ flex: 1 }} />
      {value && <Text style={styles.settingValue}>{value}</Text>}
      {rightEl}
      {onPress && !rightEl && (
        <Ionicons
          name={rtl ? 'chevron-back' : 'chevron-forward'}
          size={16}
          color={COLORS.textTertiary}
        />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { language } = useSelector(s => s.app);
  const rtl = isRTL();

  const [isWorkerAvailable, setIsWorkerAvailable] = useState(
    user?.workerProfile?.is_available ?? true
  );
  const [toggling, setToggling] = useState(false);

  const isWorker = user?.role === 'worker';

  const handleToggleAvailability = async (val) => {
    setToggling(true);
    try {
      await api.post('/workers/availability');
      setIsWorkerAvailable(val);
      Toast.show({
        type: 'success',
        text1: val ? 'You are now available' : 'You are now offline',
      });
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to update availability' });
    } finally {
      setToggling(false);
    }
  };

  const handleLanguageToggle = async () => {
    const newLang = language === 'ar' ? 'en' : 'ar';
    await setLocale(newLang);
    dispatch(setLanguage(newLang));
    Toast.show({ type: 'success', text1: newLang === 'ar' ? 'تم تغيير اللغة للعربية' : 'Language changed to English' });
  };

  const handleLogout = () => {
    Alert.alert(
      t('logout'),
      rtl ? 'هل أنت متأكد أنك تريد تسجيل الخروج؟' : 'Are you sure you want to logout?',
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: () => dispatch(logoutUser()),
        },
      ]
    );
  };

  const initials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('profile')}</Text>
        <TouchableOpacity style={styles.editBtn}>
          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.avatarEdit}>
              <Ionicons name="camera" size={14} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.userName}>{rtl ? user?.name_ar || user?.name : user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>

          <View style={styles.roleBadge}>
            <Ionicons
              name={isWorker ? 'construct-outline' : 'person-outline'}
              size={12}
              color={COLORS.primary}
            />
            <Text style={styles.roleBadgeText}>{t(user?.role || 'customer')}</Text>
          </View>

          {/* Worker stats row */}
          {isWorker && user?.workerProfile && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{parseFloat(user.workerProfile.avg_rating || 0).toFixed(1)}</Text>
                <Text style={styles.statLabel}>{t('rating')}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{user.workerProfile.completed_jobs || 0}</Text>
                <Text style={styles.statLabel}>{t('jobsDone')}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{user.workerProfile.total_reviews || 0}</Text>
                <Text style={styles.statLabel}>{t('reviews')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Worker: availability toggle */}
        {isWorker && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Worker Settings</Text>
            <SettingRow
              icon="radio-button-on-outline"
              label="Available for bookings"
              rightEl={
                <Switch
                  value={isWorkerAvailable}
                  onValueChange={handleToggleAvailability}
                  trackColor={{ false: COLORS.border, true: COLORS.successLight }}
                  thumbColor={isWorkerAvailable ? COLORS.success : COLORS.textSecondary}
                  disabled={toggling}
                />
              }
            />
          </View>
        )}

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>{t('settings')}</Text>

          <SettingRow
            icon="person-outline"
            label="Edit Profile"
            onPress={() => {}}
          />
          <View style={styles.rowSep} />
          <SettingRow
            icon="lock-closed-outline"
            label="Change Password"
            onPress={() => {}}
          />
          <View style={styles.rowSep} />
          <SettingRow
            icon="location-outline"
            label="Update Location"
            onPress={() => {}}
          />
          <View style={styles.rowSep} />
          <SettingRow
            icon="notifications-outline"
            label={t('notifications')}
            onPress={() => {}}
          />
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Preferences</Text>

          <SettingRow
            icon="language-outline"
            label={t('language')}
            value={language === 'ar' ? 'العربية' : 'English'}
            onPress={handleLanguageToggle}
          />
          <View style={styles.rowSep} />
          <SettingRow
            icon="moon-outline"
            label="Dark Mode"
            rightEl={<Switch value={false} disabled trackColor={{ false: COLORS.border }} />}
          />
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Support</Text>
          <SettingRow icon="help-circle-outline" label="Help Center" onPress={() => {}} />
          <View style={styles.rowSep} />
          <SettingRow icon="chatbubble-outline" label="Contact Us" onPress={() => {}} />
          <View style={styles.rowSep} />
          <SettingRow icon="document-text-outline" label="Terms of Service" onPress={() => {}} />
          <View style={styles.rowSep} />
          <SettingRow icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => {}} />
        </View>

        {/* Danger zone */}
        <View style={styles.section}>
          <SettingRow
            icon="log-out-outline"
            label={t('logout')}
            onPress={handleLogout}
            danger
          />
        </View>

        <Text style={styles.version}>7arefy v1.0.0 · Made in Egypt 🇪🇬</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.backgroundTertiary },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  title: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.text },
  editBtn: { padding: SPACING.xs },
  profileCard: {
    backgroundColor: COLORS.white, alignItems: 'center',
    padding: SPACING.xxl, marginBottom: SPACING.md,
  },
  avatarContainer: { position: 'relative', marginBottom: SPACING.md },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  avatarFallback: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { fontSize: 32, fontWeight: FONTS.weights.bold, color: COLORS.primary },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.white,
  },
  userName: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.text },
  userEmail: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: 4,
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.round,
  },
  roleBadgeText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  statsRow: {
    flexDirection: 'row', marginTop: SPACING.lg,
    paddingTop: SPACING.lg, borderTopWidth: 0.5, borderColor: COLORS.border, width: '100%',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 0.5, backgroundColor: COLORS.border },
  section: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    marginHorizontal: SPACING.md, marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  sectionHeader: {
    fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium,
    color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6,
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm,
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  settingIcon: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  settingIconDanger: { backgroundColor: COLORS.errorLight },
  settingLabel: { fontSize: FONTS.sizes.md, color: COLORS.text },
  settingLabelDanger: { color: COLORS.error },
  settingValue: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginRight: SPACING.sm },
  rowSep: { height: 0.5, backgroundColor: COLORS.border, marginLeft: SPACING.lg + 34 + SPACING.md },
  version: { textAlign: 'center', fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, marginTop: SPACING.lg },
});
