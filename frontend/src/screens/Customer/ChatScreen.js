// src/screens/Customer/ChatScreen.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

import { socketService } from '../../services/socketService';
import { api } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { t, isRTL } from '../../utils/i18n';

export default function ChatScreen({ navigation, route }) {
  const { conversationId, worker } = route.params;
  const { user } = useSelector((s) => s.auth);
  const rtl = isRTL();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [workerOnline, setWorkerOnline] = useState(false);

  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Load existing messages
  useEffect(() => {
    loadMessages();
    setupSocket();

    return () => {
      socketService.leaveConversation(conversationId);
      socketService.off('new_message');
      socketService.off('user_typing');
      socketService.off('user_stopped_typing');
      socketService.off('user_online');
      socketService.off('user_offline');
      socketService.off('messages_read');
    };
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const res = await api.get(`/chat/conversations/${conversationId}/messages`);
      setMessages(res.data.data.messages);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const setupSocket = () => {
    socketService.joinConversation(conversationId);

    socketService.on('new_message', (msg) => {
      if (msg.conversationId === conversationId) {
        setMessages(prev => [...prev, msg]);
        // Auto-mark as read
        socketService.markRead(conversationId);
        scrollToBottom();
      }
    });

    socketService.on('user_typing', ({ userId }) => {
      if (userId === worker?.id) setIsTyping(true);
    });

    socketService.on('user_stopped_typing', ({ userId }) => {
      if (userId === worker?.id) setIsTyping(false);
    });

    socketService.on('user_online', ({ userId }) => {
      if (userId === worker?.id) setWorkerOnline(true);
    });

    socketService.on('user_offline', ({ userId }) => {
      if (userId === worker?.id) setWorkerOnline(false);
    });
  };

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const handleSend = async () => {
    if (!inputText.trim() || sending) return;
    const content = inputText.trim();
    setInputText('');
    setSending(true);

    // Optimistic UI
    const tempMsg = {
      id: `temp-${Date.now()}`,
      content,
      sender_id: user.id,
      senderId: user.id,
      createdAt: new Date().toISOString(),
      created_at: new Date().toISOString(),
      isTemp: true,
    };
    setMessages(prev => [...prev, tempMsg]);
    scrollToBottom();

    try {
      socketService.sendMessage({
        conversationId,
        message: content,
        receiverId: worker?.id,
      });
    } catch {
      // Remove temp message on failure
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
      setInputText(content);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (text) => {
    setInputText(text);
    socketService.startTyping(conversationId);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(conversationId);
    }, 1500);
  };

  const renderMessage = useCallback(({ item, index }) => {
    const isOwn = item.sender_id === user.id || item.senderId === user.id;
    const prevMsg = messages[index - 1];
    const showAvatar = !isOwn && (!prevMsg || prevMsg.sender_id !== item.sender_id);
    const time = new Date(item.createdAt || item.created_at).toLocaleTimeString(
      rtl ? 'ar-EG' : 'en-US',
      { hour: '2-digit', minute: '2-digit' }
    );

    return (
      <View style={[styles.msgRow, isOwn ? styles.msgRowOwn : styles.msgRowOther]}>
        {!isOwn && (
          <View style={[styles.msgAvatar, !showAvatar && styles.msgAvatarHidden]}>
            <Text style={styles.msgAvatarText}>
              {worker?.name?.substring(0, 2).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
          <Text style={[styles.bubbleText, isOwn && styles.bubbleTextOwn]}>
            {item.content}
          </Text>
          <View style={[styles.bubbleMeta, isOwn ? styles.bubbleMetaOwn : {}]}>
            <Text style={[styles.bubbleTime, isOwn && styles.bubbleTimeOwn]}>{time}</Text>
            {isOwn && (
              <Ionicons
                name={item.isTemp ? 'time-outline' : item.is_read ? 'checkmark-done' : 'checkmark'}
                size={12}
                color={item.isTemp ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.8)'}
              />
            )}
          </View>
        </View>
      </View>
    );
  }, [messages, user.id, worker]);

  const renderDateSeparator = (dateString) => (
    <View style={styles.dateSep}>
      <View style={styles.dateSepLine} />
      <Text style={styles.dateSepText}>{dateString}</Text>
      <View style={styles.dateSepLine} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, rtl && styles.rtlRow]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={[styles.headerInfo, rtl && styles.rtlRow]}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>{worker?.name?.substring(0, 2).toUpperCase()}</Text>
            {workerOnline && <View style={styles.headerOnlineDot} />}
          </View>
          <View>
            <Text style={styles.headerName}>{rtl ? worker?.name_ar : worker?.name}</Text>
            <Text style={[styles.headerStatus, workerOnline && styles.headerStatusOnline]}>
              {workerOnline ? t('chatOnline') : t('offline')}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.headerAction}>
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => renderDateSeparator('Today')}
        />
      )}

      {/* Typing indicator */}
      {isTyping && (
        <View style={styles.typingIndicator}>
          <View style={styles.typingDots}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.typingDot, { opacity: 0.4 + i * 0.2 }]} />
            ))}
          </View>
          <Text style={styles.typingText}>{rtl ? worker?.name_ar : worker?.name} is typing...</Text>
        </View>
      )}

      {/* Input Bar */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.inputBar, rtl && styles.rtlRow]}>
          <TextInput
            style={[styles.input, rtl && styles.inputRTL]}
            placeholder={t('typeMessage')}
            placeholderTextColor={COLORS.textTertiary}
            value={inputText}
            onChangeText={handleTyping}
            multiline
            maxLength={1000}
            textAlign={rtl ? 'right' : 'left'}
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
          >
            <Ionicons name="send" size={18} color={COLORS.white} style={rtl && { transform: [{ scaleX: -1 }] }} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 0.5, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginHorizontal: SPACING.sm },
  headerAvatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  headerAvatarText: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium, color: COLORS.info },
  headerOnlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: COLORS.success, borderWidth: 1.5, borderColor: COLORS.white,
  },
  headerName: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  headerStatus: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  headerStatusOnline: { color: COLORS.success },
  headerAction: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  messagesList: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  dateSep: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginVertical: SPACING.lg },
  dateSepLine: { flex: 1, height: 0.5, backgroundColor: COLORS.border },
  dateSepText: { fontSize: FONTS.sizes.xs, color: COLORS.textTertiary },
  msgRow: { flexDirection: 'row', marginBottom: 4, alignItems: 'flex-end', gap: 8 },
  msgRowOwn: { justifyContent: 'flex-end' },
  msgRowOther: { justifyContent: 'flex-start' },
  msgAvatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  msgAvatarHidden: { opacity: 0 },
  msgAvatarText: { fontSize: 10, fontWeight: FONTS.weights.medium, color: COLORS.info },
  bubble: {
    maxWidth: '75%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10,
  },
  bubbleOwn: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: COLORS.backgroundSecondary, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: FONTS.sizes.md, color: COLORS.text, lineHeight: 20 },
  bubbleTextOwn: { color: COLORS.white },
  bubbleMeta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  bubbleMetaOwn: { justifyContent: 'flex-end' },
  bubbleTime: { fontSize: 10, color: COLORS.textTertiary },
  bubbleTimeOwn: { color: 'rgba(255,255,255,0.7)' },
  typingIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  typingDots: { flexDirection: 'row', gap: 3 },
  typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.textTertiary },
  typingText: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    paddingBottom: Platform.OS === 'ios' ? SPACING.xl : SPACING.md,
    borderTopWidth: 0.5, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1, maxHeight: 120, borderRadius: RADIUS.xxl,
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.lg, paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: FONTS.sizes.md, color: COLORS.text,
  },
  inputRTL: { textAlign: 'right' },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.textTertiary },
});
