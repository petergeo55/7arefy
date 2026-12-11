// src/screens/Customer/ChatListScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';

import api from '../../services/api';
import { socketService } from '../../services/socketService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

function ConversationItem({ item, onPress, currentUserId, rtl }) {
  const other = item.otherUser;
  const isUnread = item.unread_count > 0;
  const lastTime = item.last_message_at
    ? new Date(item.last_message_at).toLocaleTimeString(rtl ? 'ar-EG' : 'en-US', {
        hour: '2-digit', minute: '2-digit',
      })
    : '';

  return (
    <TouchableOpacity
      style={[styles.convItem, rtl && styles.rtlRow]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {other?.name?.substring(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={[styles.onlineDot, { opacity: 0.6 }]} />
      </View>

      <View style={[styles.convBody, rtl && styles.rtlFlex]}>
        <View style={[styles.convTop, rtl && styles.rtlRow]}>
          <Text style={[styles.convName, isUnread && styles.convNameBold]} numberOfLines={1}>
            {rtl ? other?.name_ar || other?.name : other?.name}
          </Text>
          <Text style={styles.convTime}>{lastTime}</Text>
        </View>
        <View style={[styles.convBottom, rtl && styles.rtlRow]}>
          <Text
            style={[styles.convLastMsg, isUnread && styles.convLastMsgBold]}
            numberOfLines={1}
          >
            {item.last_message || 'Start a conversation'}
          </Text>
          {isUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>
                {item.unread_count > 9 ? '9+' : item.unread_count}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ChatListScreen({ navigation }) {
  const { user } = useSelector(s => s.auth);
  const rtl = isRTL();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data.data.conversations);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadConversations(); }, [loadConversations]));

  useEffect(() => {
    // Listen for new messages to update conversation list
    const handler = () => loadConversations();
    socketService.on('new_message', handler);
    return () => socketService.off('new_message', handler);
  }, [loadConversations]);

  const onRefresh = () => { setRefreshing(true); loadConversations(); };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('messages')}</Text>
        <TouchableOpacity style={styles.composeBtn}>
          <Ionicons name="create-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={56} color={COLORS.textTertiary} />
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptySubtitle}>
            Book a worker to start chatting with them
          </Text>
          <TouchableOpacity
            style={styles.findBtn}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={styles.findBtnText}>Find Workers</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <ConversationItem
              item={item}
              currentUserId={user?.id}
              rtl={rtl}
              onPress={() =>
                navigation.navigate('Chat', {
                  conversationId: item.id,
                  worker: item.otherUser,
                })
              }
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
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
  title: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.medium, color: COLORS.text },
  composeBtn: { padding: SPACING.xs },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  convItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  rtlFlex: { alignItems: 'flex-end' },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: FONTS.weights.medium, color: COLORS.info },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: COLORS.success, borderWidth: 2, borderColor: COLORS.white,
  },
  convBody: { flex: 1 },
  convTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  convName: { fontSize: FONTS.sizes.md, color: COLORS.text, flex: 1 },
  convNameBold: { fontWeight: FONTS.weights.medium },
  convTime: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary },
  convBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  convLastMsg: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, flex: 1 },
  convLastMsgBold: { fontWeight: FONTS.weights.medium, color: COLORS.text },
  unreadBadge: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadCount: { fontSize: 10, fontWeight: FONTS.weights.bold, color: COLORS.white },
  separator: { height: 0.5, backgroundColor: COLORS.border, marginLeft: 82 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.medium, color: COLORS.text },
  emptySubtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center' },
  findBtn: {
    marginTop: SPACING.md, backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md, borderRadius: RADIUS.lg,
  },
  findBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium },
});
