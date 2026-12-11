// src/components/common/MapPreview.js
import React, { useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, FONTS } from '../../utils/theme';

const CAIRO_CENTER = { latitude: 30.0444, longitude: 31.2357 };

export default function MapPreview({
  userLocation,
  workers = [],
  onWorkerPress,
  onExpandPress,
  height = 200,
}) {
  const mapRef = useRef(null);
  const center = userLocation || CAIRO_CENTER;

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          ...center,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        toolbarEnabled={false}
        scrollEnabled={false}
        zoomEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
      >
        {/* User radius circle */}
        {userLocation && (
          <Circle
            center={userLocation}
            radius={5000}
            strokeColor="rgba(216,90,48,0.3)"
            fillColor="rgba(216,90,48,0.08)"
          />
        )}

        {/* Worker markers */}
        {workers.map(worker => (
          worker.latitude && worker.longitude ? (
            <Marker
              key={worker.id}
              coordinate={{
                latitude: parseFloat(worker.latitude),
                longitude: parseFloat(worker.longitude),
              }}
              onPress={() => onWorkerPress?.(worker)}
            >
              <View style={styles.markerWrap}>
                <View style={styles.marker}>
                  <Text style={styles.markerIcon}>
                    {worker.workerProfile?.category?.icon || '👷'}
                  </Text>
                </View>
                <View style={styles.markerTail} />
              </View>
            </Marker>
          ) : null
        ))}
      </MapView>

      {/* Expand button */}
      <TouchableOpacity style={styles.expandBtn} onPress={onExpandPress}>
        <Ionicons name="expand-outline" size={16} color={COLORS.text} />
      </TouchableOpacity>

      {/* Worker count pill */}
      <View style={styles.countPill}>
        <Ionicons name="people-outline" size={12} color={COLORS.primary} />
        <Text style={styles.countText}>{workers.length} nearby</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg, overflow: 'hidden',
    marginHorizontal: SPACING.md, marginVertical: SPACING.sm,
    position: 'relative',
  },
  markerWrap: { alignItems: 'center' },
  marker: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.primary,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4, elevation: 4,
  },
  markerIcon: { fontSize: 18 },
  markerTail: {
    width: 0, height: 0,
    borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: COLORS.primary, marginTop: -1,
  },
  expandBtn: {
    position: 'absolute', top: SPACING.sm, right: SPACING.sm,
    backgroundColor: COLORS.white, borderRadius: 8, padding: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
  },
  countPill: {
    position: 'absolute', bottom: SPACING.sm, right: SPACING.sm,
    backgroundColor: COLORS.white, borderRadius: RADIUS.round,
    paddingHorizontal: 10, paddingVertical: 4,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
  },
  countText: { fontSize: FONTS.sizes.xs, color: COLORS.text, fontWeight: FONTS.weights.medium },
});
