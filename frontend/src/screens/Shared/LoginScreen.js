// src/screens/Shared/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import Toast from 'react-native-toast-message';

import { loginUser } from '../../store/slices/authSlice';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';
import api from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateUser } from '../../store/slices/authSlice';

export default function LoginScreen({ navigation }) {
  const dispatch  = useDispatch();
  const { loading, error } = useSelector(s => s.auth);
  const rtl = isRTL();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [role, setRole]         = useState('customer'); // customer | worker

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Toast.show({ type: 'error', text1: 'Missing fields', text2: 'Please enter your email and password' });
      return;
    }
    const result = await dispatch(loginUser({ email: email.trim().toLowerCase(), password }));
    if (loginUser.rejected.match(result)) {
      Toast.show({ type: 'error', text1: 'Login failed', text2: result.payload || 'Invalid credentials' });
    }
  };


  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.logoSection}>
            <Image 
              source={require('../../../assets/logo.png')} 
              style={styles.logoImage} 
              resizeMode="contain" 
            />
            <Text style={styles.tagline}>{t('tagline')}</Text>
          </View>

          {/* Role toggle */}
          <View style={styles.roleToggle}>
            <Text style={styles.roleLabel}>{t('signupAs')}</Text>
            <View style={styles.roleButtons}>
              {['customer', 'worker'].map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                  onPress={() => setRole(r)}
                >
                  <Ionicons
                    name={r === 'customer' ? 'person-outline' : 'construct-outline'}
                    size={16}
                    color={role === r ? COLORS.white : COLORS.textSecondary}
                  />
                  <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                    {t(r)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, rtl && styles.textRTL]}>{t('email')}</Text>
              <View style={[styles.inputWrapper, rtl && styles.inputWrapperRTL]}>
                <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} style={rtl ? styles.inputIconRTL : styles.inputIcon} />
                <TextInput
                  style={[styles.input, rtl && styles.inputRTL]}
                  placeholder="example@email.com"
                  placeholderTextColor={COLORS.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textAlign={rtl ? 'right' : 'left'}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, rtl && styles.textRTL]}>{t('password')}</Text>
              <View style={[styles.inputWrapper, rtl && styles.inputWrapperRTL]}>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={rtl ? styles.inputIconRTL : styles.inputIcon} />
                <TextInput
                  style={[styles.input, rtl && styles.inputRTL]}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  textAlign={rtl ? 'right' : 'left'}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={styles.forgotText}>{t('forgotPassword')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.primaryBtnText}>{t('login')}</Text>
              )}
            </TouchableOpacity>
          </View>



          {/* Footer */}
          <View style={[styles.footer, rtl && styles.footerRTL]}>
            <Text style={styles.footerText}>{t('noAccount')} </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.footerLink}>{t('register')}</Text>
            </TouchableOpacity>
          </View>

          {/* Demo credentials hint */}
          <View style={styles.demoHint}>
            <Text style={styles.demoTitle}>Demo credentials:</Text>
            <Text style={styles.demoText}>Customer: sara@example.com / Customer@123</Text>
            <Text style={styles.demoText}>Worker: mohamed.hassan@7arefy.com / Worker@123</Text>
            <Text style={styles.demoText}>Admin: admin@7arefy.com / Admin@1234</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.xxl, paddingBottom: SPACING.xxl },
  logoSection: { alignItems: 'center', paddingTop: SPACING.xxxl, marginBottom: SPACING.xl },
  logoImage: { width: 220, height: 220, marginBottom: SPACING.sm },
  tagline: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: SPACING.sm, textAlign: 'center', opacity: 0.8 },
  roleToggle: { marginBottom: SPACING.xl, marginTop: SPACING.sm },
  roleLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.md, textAlign: 'center', fontWeight: '500' },
  roleButtons: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: RADIUS.round, padding: 4, gap: 4 },
  roleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 10, borderRadius: RADIUS.round,
  },
  roleBtnActive: { backgroundColor: COLORS.primary, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 2 },
  roleBtnText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary },
  roleBtnTextActive: { color: COLORS.white },
  form: { gap: SPACING.lg },
  inputGroup: { gap: 8 },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text },
  textRTL: { textAlign: 'right', writingDirection: 'rtl' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: RADIUS.md, backgroundColor: '#F9FAFB',
    paddingHorizontal: SPACING.md,
    height: 56,
  },
  inputWrapperRTL: { flexDirection: 'row-reverse' },
  inputIcon: { marginRight: SPACING.sm },
  inputIconRTL: { marginLeft: SPACING.sm },
  input: { flex: 1, height: '100%', fontSize: FONTS.sizes.md, color: COLORS.text },
  inputRTL: { textAlign: 'right' },
  eyeBtn: { padding: SPACING.xs },
  forgotBtn: { alignSelf: 'flex-end', marginTop: -4 },
  forgotText: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    height: 56, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.sm,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  primaryBtnDisabled: { opacity: 0.65 },
  primaryBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700', letterSpacing: 0.5 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '500' },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.md,
    borderWidth: 1, borderColor: '#E5E7EB', borderRadius: RADIUS.md,
    height: 56, backgroundColor: COLORS.white,
  },
  googleIcon: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#E6F1FB',
    alignItems: 'center', justifyContent: 'center',
  },
  googleBtnText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.text },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xxxl },
  footerRTL: { flexDirection: 'row-reverse' },
  footerText: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, fontWeight: '500' },
  footerLink: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.primary, paddingHorizontal: 4 },
  demoHint: {
    marginTop: SPACING.lg, padding: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary, borderRadius: RADIUS.md,
    borderLeftWidth: 3, borderLeftColor: COLORS.primary,
  },
  demoTitle: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium, color: COLORS.primary, marginBottom: 4 },
  demoText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, fontFamily: 'monospace', marginTop: 2 },
});
