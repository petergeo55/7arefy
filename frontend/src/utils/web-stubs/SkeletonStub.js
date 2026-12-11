// SkeletonStub.js — Web stub for react-native-skeleton-placeholder
import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';

const SkeletonPlaceholder = ({ children, backgroundColor = '#E1E9EE', highlightColor = '#F2F8FC', borderRadius = 4 }) => {
  return (
    <View style={styles.container}>
      {children}
    </View>
  );
};

SkeletonPlaceholder.Item = ({ width, height, borderRadius = 4, marginBottom, marginTop, marginLeft, marginRight, style }) => (
  <View
    style={[
      {
        width,
        height,
        borderRadius,
        marginBottom,
        marginTop,
        marginLeft,
        marginRight,
        backgroundColor: '#E1E9EE',
      },
      style,
    ]}
  />
);

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});

export default SkeletonPlaceholder;
