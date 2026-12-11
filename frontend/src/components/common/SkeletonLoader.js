// src/components/common/SkeletonLoader.js
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../../utils/theme';

function SkeletonBox({ width, height, borderRadius = RADIUS.md, style }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius, backgroundColor: COLORS.backgroundTertiary },
        { opacity },
        style,
      ]}
    />
  );
}

export function WorkerCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <SkeletonBox width={50} height={50} borderRadius={25} />
        <View style={styles.infoCol}>
          <SkeletonBox width={140} height={14} />
          <SkeletonBox width={100} height={11} style={{ marginTop: 6 }} />
          <SkeletonBox width={80} height={10} style={{ marginTop: 5 }} />
        </View>
      </View>
      <View style={[styles.row, { marginTop: 10, gap: 6 }]}>
        <SkeletonBox width={70} height={22} borderRadius={11} />
        <SkeletonBox width={60} height={22} borderRadius={11} />
        <SkeletonBox width={80} height={22} borderRadius={11} />
      </View>
    </View>
  );
}

export default function SkeletonLoader({ count = 3 }) {
  return (
    <View style={{ gap: SPACING.md, padding: SPACING.md }}>
      {Array.from({ length: count }).map((_, i) => (
        <WorkerCardSkeleton key={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.md, borderWidth: 0.5, borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  infoCol: { gap: 0 },
});
