// src/components/common/CategoryGrid.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { isRTL } from '../../utils/i18n';

const FALLBACK_CATEGORIES = [
  { id: '1', name: 'Electrician', name_ar: 'كهربائي', icon: '⚡' },
  { id: '2', name: 'Plumber',     name_ar: 'سباك',    icon: '🔧' },
  { id: '3', name: 'Carpenter',   name_ar: 'نجار',    icon: '🪚' },
  { id: '4', name: 'Painter',     name_ar: 'نقاش',    icon: '🎨' },
  { id: '5', name: 'AC Tech',     name_ar: 'فني تكييف', icon: '❄️' },
  { id: '6', name: 'Tiler',       name_ar: 'فني سيراميك', icon: '🏠' },
  { id: '7', name: 'Welder',      name_ar: 'حداد',    icon: '🔩' },
  { id: '8', name: 'Cleaner',     name_ar: 'نظافة',   icon: '🧹' },
];

export default function CategoryGrid({ onSelect, horizontal = false }) {
  const { categories } = useSelector(s => s.app);
  const rtl = isRTL();
  const list = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  if (horizontal) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hScroll}
      >
        {list.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={styles.hItem}
            onPress={() => onSelect?.(cat)}
          >
            <View style={styles.hIconWrap}>
              <Text style={styles.icon}>{cat.icon}</Text>
            </View>
            <Text style={styles.hLabel} numberOfLines={1}>
              {rtl ? cat.name_ar : cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  return (
    <View style={styles.grid}>
      {list.slice(0, 8).map(cat => (
        <TouchableOpacity
          key={cat.id}
          style={styles.gridItem}
          onPress={() => onSelect?.(cat)}
          activeOpacity={0.7}
        >
          <View style={styles.gridIconWrap}>
            <Text style={styles.icon}>{cat.icon}</Text>
          </View>
          <Text style={styles.gridLabel} numberOfLines={1}>
            {rtl ? cat.name_ar : cat.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.md, gap: SPACING.sm },
  gridItem: { width: '22%', alignItems: 'center' },
  gridIconWrap: {
    width: 52, height: 52, borderRadius: RADIUS.lg,
    backgroundColor: COLORS.backgroundSecondary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 5,
  },
  icon: { fontSize: 24 },
  gridLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center' },
  hScroll: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  hItem: { alignItems: 'center', width: 68 },
  hIconWrap: {
    width: 56, height: 56, borderRadius: RADIUS.xl,
    backgroundColor: COLORS.backgroundSecondary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 5,
  },
  hLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center' },
});
