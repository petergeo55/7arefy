// src/screens/Shared/ChatScreen.js
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ar';

import { fetchMessages, addMessage } from '../../store/slices/chatSlice';
import { socketService } from '../../services/socketService';
const { COLORS, SIZES, SHADOWS } = require('../../constants/theme');

dayjs.extend(relativeTime);
dayjs.locale('ar');

export default function ChatScreen({ navigation, route }) {
  const { conversation } = route.params;
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { messages: allMessages, messagesLoading, typingUsers } = useSelector((s) => s.chat);

  const messages = allMessages[conversation.id] || [];
  const typingList = typingUsers[conversation.id] || [];
  const isOtherTyping = typingList.some((id) => id !== user.id);

  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const flatListRef = useRef(null);
  const typingTimer = useRef(null);

  const otherUser = conversation.otherUser || {};

  useEffect(() => {
    // Join socket room
    socketService.joinConversation(conversation.id);
    socketService.markRead(conversation.id);

    // Load messages
    dispatch(fetchMessages({ conversationId: conversation.id }));

    return () => {
      socketService.stopTyping(conversation.id);
    };
  }, [conversation.id]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || isSending) return;

    setInputText('');
    setIsSending(true);
    socketService.stopTyping(conversation.id);

    // Optimistic local message
    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      conversationId: conversation.id,
      senderId: user.id,
      content: text,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };
    dispatch(addMessage({ conversationId: conversation.id, message: optimisticMsg }));

    const sent = socketService.sendMessage({
      conversationId: conversation.id,
      message: text,
      receiverId: otherUser.id,
    });

    if (!sent) {
      // Fallback via REST if socket disconnected
      import('../../services/api').then(({ chatApi }) => {
        // REST fallback would go here
      });
    }
    setIsSending(false);
  }, [inputText, isSending, conversation.id, user.id, otherUser.id, dispatch]);

  const handleTyping = useCallback((text) => {
    setInputText(text);
    socketService.startTyping(conversation.id);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketService.stopTyping(conversation.id);
    }, 1500);
  }, [conversation.id]);

  const renderMessage = ({ item, index }) => {
    const isMine = item.senderId === user.id;
    const prevMsg = messages[index - 1];
    const showAvatar = !isMine && (index === 0 || messages[index - 1]?.senderId !== item.senderId);
    const showTimestamp = index === 0 ||
      dayjs(item.createdAt).diff(dayjs(prevMsg?.createdAt), 'minute') > 5;

    return (
      <View>
        {showTimestamp && (
          <View style={styles.timestampRow}>
            <Text style={styles.timestamp}>{dayjs(item.createdAt).format('HH:mm')}</Text>
          </View>
        )}
        <View style={[styles.messageRow, isMine && styles.messageRowMine]}>
          {!isMine && (
            <View style={styles.avatarPlaceholder}>
              {showAvatar ? (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {otherUser.name?.charAt(0).toUpperCase() || '?'}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
          <View style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleOther,
            item.isOptimistic && { opacity: 0.7 }
          ]}>
            <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
              {item.content}
            </Text>
            <View style={styles.bubbleMeta}>
              <Text style={[styles.bubbleTime, isMine && styles.bubbleTimeMine]}>
                {dayjs(item.createdAt).format('HH:mm')}
              </Text>
              {isMine && (
                <Ionicons
                  name={item.is_read ? 'checkmark-done' : 'checkmark'}
                  size={12}
                  color={item.is_read ? '#7ECFF5' : 'rgba(255,255,255,0.6)'}
                  style={{ marginStart: 3 }}
                />
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => (
    isOtherTyping && (
      <View style={[styles.messageRow]}>
        <View style={styles.avatarPlaceholder}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{otherUser.name?.charAt(0).toUpperCase()}</Text>
          </View>
        </View>
        <View style={[styles.bubble, styles.bubbleOther, styles.typingBubble]}>
          <View style={styles.typingDots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.dot, { animationDelay: `${i * 0.2}s` }]} />
            ))}
          </View>
        </View>
      </View>
    )
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.gray800} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>
              {otherUser.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
          <View>
            <Text style={styles.headerName}>{otherUser.name_ar || otherUser.name}</Text>
            <Text style={styles.headerStatus}>
              {isOtherTyping ? '✏️ يكتب...' : '● متصل'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.callBtn}>
          <Ionicons name="call-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {messagesLoading && messages.length === 0 ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            ListFooterComponent={renderTypingIndicator}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.attachBtn}>
            <Ionicons name="attach-outline" size={22} color={COLORS.gray500} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={handleTyping}
            placeholder="اكتب رسالة..."
            placeholderTextColor={COLORS.gray400}
            multiline
            maxLength={1000}
            textAlign="right"
          />
          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
    ...SHADOWS.sm,
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: { fontSize: 16, fontWeight: '700', color: COLORS.info },
  headerName: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  headerStatus: { fontSize: 11, color: COLORS.success, marginTop: 1 },
  callBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  messagesList: { padding: 16, paddingBottom: 8 },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  timestampRow: { alignItems: 'center', marginVertical: 12 },
  timestamp: { fontSize: 11, color: COLORS.gray400, backgroundColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  messageRowMine: { justifyContent: 'flex-end' },
  avatarPlaceholder: { width: 34, marginEnd: 6 },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '700', color: COLORS.info },
  bubble: {
    maxWidth: '75%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9,
    ...SHADOWS.sm,
  },
  bubbleMine: { backgroundColor: COLORS.primary, borderBottomEndRadius: 4 },
  bubbleOther: { backgroundColor: COLORS.surface, borderBottomStartRadius: 4 },
  bubbleText: { fontSize: SIZES.body, color: COLORS.gray800, lineHeight: 22 },
  bubbleTextMine: { color: '#fff' },
  bubbleMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, marginTop: 3 },
  bubbleTime: { fontSize: 10, color: COLORS.gray400 },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.7)' },
  typingBubble: { paddingVertical: 12, paddingHorizontal: 16 },
  typingDots: { flexDirection: 'row', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.gray400 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 0.5, borderTopColor: COLORS.border,
  },
  attachBtn: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
    borderRadius: 18, backgroundColor: COLORS.gray100,
  },
  textInput: {
    flex: 1, minHeight: 36, maxHeight: 120,
    backgroundColor: COLORS.gray100, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 9,
    fontSize: SIZES.body, color: COLORS.gray800,
  },
  sendBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.gray300 },
});
