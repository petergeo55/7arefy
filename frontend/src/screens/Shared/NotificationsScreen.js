// src/screens/Shared/NotificationsScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

const TYPE_ICON = {
  booking: { icon: 'calendar', color: '#185FA5', bg: '#E6F1FB' },
  message: { icon: 'chatbubble', color: '#3B6D11', bg: '#EAF3DE' },
  review:  { icon: 'star', color: '#EF9F27', bg: '#FAEEDA' },
  payment: { icon: 'cash', color: '#D85A30', bg: '#FAECE7' },
  system:  { icon: 'information-circle', color: '#888', bg: '#F1EFE8' },
};

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/users/notifications');
      setNotifications(res.data.data.notifications);
      await api.patch('/users/notifications/read-all');
    } catch { /* ignore */ }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const timeAgo = (dateStr) => {
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ساعة`;
    return `${Math.floor(diff / 86400)} يوم`;
  };

  const renderItem = ({ item }) => {
    const cfg = TYPE_ICON[item.type] || TYPE_ICON.system;
    return (
      <TouchableOpacity style={[styles.item, !item.is_read && styles.itemUnread]} activeOpacity={0.7}>
        <View style={[styles.iconWrap, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={20} color={cfg.color} />
        </View>
        <View style={styles.itemBody}>
          <Text style={styles.itemTitle}>{item.title_ar || item.title}</Text>
          <Text style={styles.itemMsg} numberOfLines={2}>{item.body_ar || item.body}</Text>
          <Text style={styles.itemTime}>{timeAgo(item.created_at)}</Text>
        </View>
        {!item.is_read && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
        <Text style={styles.title}>الإشعارات</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      ) : notifications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 52 }}>🔔</Text>
          <Text style={styles.emptyTitle}>لا توجد إشعارات</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(n) => n.id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
        />
      )}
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
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingBottom: 40 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, backgroundColor: COLORS.surface },
  itemUnread: { backgroundColor: '#FFF8F6' },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  itemMsg: { fontSize: SIZES.small, color: COLORS.gray500, marginTop: 3, lineHeight: 18 },
  itemTime: { fontSize: SIZES.caption, color: COLORS.gray400, marginTop: 5 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 6 },
  sep: { height: 0.5, backgroundColor: COLORS.border },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: SIZES.subtitle, color: COLORS.gray500 },
});
