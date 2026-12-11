// src/screens/Shared/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';

import { register } from '../../store/slices/authSlice';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

const CITIES = ['Cairo', 'Alexandria', 'Giza', 'Sharm El-Sheikh', 'Hurghada', 'Luxor', 'Aswan', 'Port Said', 'Suez', 'Mansoura'];

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading } = useSelector(s => s.auth);
  const rtl = isRTL();

  const [form, setForm] = useState({
    name: '', name_ar: '', email: '', phone: '',
    password: '', confirmPassword: '',
    role: 'customer', city: 'Cairo',
  });
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState(1); // 1=basic info, 2=account details

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const validateStep1 = () => {
    if (!form.name.trim()) { Toast.show({ type: 'error', text1: 'Name is required' }); return false; }
    if (!form.phone.trim()) { Toast.show({ type: 'error', text1: 'Phone is required' }); return false; }
    return true;
  };

  const handleRegister = async () => {
    if (!form.email.trim() || !form.password) {
      Toast.show({ type: 'error', text1: 'All fields required' }); return;
    }
    if (form.password !== form.confirmPassword) {
      Toast.show({ type: 'error', text1: 'Passwords do not match' }); return;
    }
    if (form.password.length < 8) {
      Toast.show({ type: 'error', text1: 'Password must be at least 8 characters' }); return;
    }

    const result = await dispatch(register({
      name: form.name,
      name_ar: form.name_ar || form.name,
      email: form.email.trim().toLowerCase(),
      password: form.password,
      phone: form.phone,
      role: form.role,
      city: form.city,
      preferred_language: rtl ? 'ar' : 'en',
    }));

    if (register.rejected.match(result)) {
      Toast.show({ type: 'error', text1: 'Registration failed', text2: result.payload });
    }
  };

  const InputField = ({ icon, placeholder, value, onChangeText, keyboardType, secureTextEntry, right }) => (
    <View style={styles.inputWrapper}>
      <Ionicons name={icon} size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
      <TextInput
        style={[styles.input, rtl && styles.inputRTL]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textTertiary}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        textAlign={rtl ? 'right' : 'left'}
      />
      {right}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={[styles.header, rtl && styles.rtlRow]}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(1) : navigation.goBack()} style={styles.backBtn}>
            <Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Account</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Step indicator */}
        <View style={styles.steps}>
          {[1, 2].map(s => (
            <React.Fragment key={s}>
              <View style={[styles.stepDot, step >= s && styles.stepDotActive]}>
                {step > s
                  ? <Ionicons name="checkmark" size={12} color={COLORS.white} />
                  : <Text style={[styles.stepNum, step >= s && styles.stepNumActive]}>{s}</Text>
                }
              </View>
              {s < 2 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
            </React.Fragment>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Role toggle */}
          <Text style={styles.sectionTitle}>I am a...</Text>
          <View style={styles.roleRow}>
            {[
              { key: 'customer', icon: 'person-outline', label: t('customer'), desc: 'I need services' },
              { key: 'worker', icon: 'construct-outline', label: t('worker'), desc: 'I offer services' },
            ].map(r => (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleCard, form.role === r.key && styles.roleCardActive]}
                onPress={() => update('role', r.key)}
              >
                <Ionicons name={r.icon} size={24} color={form.role === r.key ? COLORS.primary : COLORS.textSecondary} />
                <Text style={[styles.roleCardLabel, form.role === r.key && styles.roleCardLabelActive]}>{r.label}</Text>
                <Text style={styles.roleCardDesc}>{r.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {step === 1 ? (
            <>
              <Text style={styles.sectionTitle}>Personal Info</Text>
              <View style={styles.form}>
                <InputField icon="person-outline" placeholder="Full name (English)" value={form.name} onChangeText={v => update('name', v)} />
                <InputField icon="language-outline" placeholder="الاسم بالعربي (اختياري)" value={form.name_ar} onChangeText={v => update('name_ar', v)} />
                <InputField icon="call-outline" placeholder="Phone number" value={form.phone} onChangeText={v => update('phone', v)} keyboardType="phone-pad" />

                <Text style={[styles.sectionTitle, { marginTop: SPACING.md }]}>City</Text>
                <View style={styles.citiesWrap}>
                  {CITIES.map(city => (
                    <TouchableOpacity
                      key={city}
                      style={[styles.cityChip, form.city === city && styles.cityChipActive]}
                      onPress={() => update('city', city)}
                    >
                      <Text style={[styles.cityChipText, form.city === city && styles.cityChipTextActive]}>{city}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.nextBtn}
                onPress={() => validateStep1() && setStep(2)}
              >
                <Text style={styles.nextBtnText}>Next →</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Account Details</Text>
              <View style={styles.form}>
                <InputField icon="mail-outline" placeholder="Email address" value={form.email} onChangeText={v => update('email', v)} keyboardType="email-address" />
                <InputField
                  icon="lock-closed-outline"
                  placeholder="Password (min. 8 characters)"
                  value={form.password}
                  onChangeText={v => update('password', v)}
                  secureTextEntry={!showPass}
                  right={
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                      <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  }
                />
                <InputField
                  icon="lock-closed-outline"
                  placeholder="Confirm password"
                  value={form.confirmPassword}
                  onChangeText={v => update('confirmPassword', v)}
                  secureTextEntry={!showPass}
                />
              </View>

              <TouchableOpacity
                style={[styles.nextBtn, loading && styles.nextBtnDisabled]}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color={COLORS.white} />
                  : <Text style={styles.nextBtnText}>Create Account</Text>
                }
              </TouchableOpacity>
            </>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('haveAccount')} </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>{t('login')}</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 0.5, borderColor: COLORS.border,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  steps: {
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
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 6 },
  stepLineActive: { backgroundColor: COLORS.primary },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text, marginBottom: SPACING.md, marginTop: SPACING.sm },
  roleRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  roleCard: {
    flex: 1, alignItems: 'center', gap: 6, padding: SPACING.lg,
    borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  roleCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  roleCardLabel: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.textSecondary },
  roleCardLabelActive: { color: COLORS.primary },
  roleCardDesc: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary, textAlign: 'center' },
  form: { gap: SPACING.sm, marginBottom: SPACING.lg },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 0.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    backgroundColor: COLORS.white, paddingHorizontal: SPACING.md,
  },
  inputIcon: { marginRight: SPACING.sm },
  input: { flex: 1, paddingVertical: SPACING.md, fontSize: FONTS.sizes.md, color: COLORS.text },
  inputRTL: { textAlign: 'right' },
  eyeBtn: { padding: SPACING.xs },
  citiesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  cityChip: {
    paddingHorizontal: SPACING.md, paddingVertical: 6,
    borderRadius: RADIUS.round, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  cityChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  cityChipText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  cityChipTextActive: { color: COLORS.primary, fontWeight: FONTS.weights.medium },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg, alignItems: 'center', marginBottom: SPACING.lg,
  },
  nextBtnDisabled: { opacity: 0.6 },
  nextBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  footerLink: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.primary },
});
