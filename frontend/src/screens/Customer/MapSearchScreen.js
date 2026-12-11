// src/screens/Customer/MapSearchScreen.js
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSelector } from 'react-redux';
import { COLORS, SIZES, SHADOWS } from '../../constants/theme';

const CAIRO = { latitude: 30.0444, longitude: 31.2357, latitudeDelta: 0.08, longitudeDelta: 0.08 };

export default function MapSearchScreen({ navigation }) {
  const { list: workers } = useSelector((s) => s.workers);
  const { userLocation } = useSelector((s) => s.app);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const mapRef = useRef(null);

  const handleMarkerPress = (worker) => {
    setSelectedWorker(worker);
    if (worker.latitude && worker.longitude) {
      mapRef.current?.animateToRegion({
        latitude: parseFloat(worker.latitude),
        longitude: parseFloat(worker.longitude),
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 400);
    }
  };

  return (
    <View style={styles.container}>
      {/* Back button */}
      <SafeAreaView style={styles.overlay} edges={['top']}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.gray800} />
        </TouchableOpacity>
        <View style={styles.titlePill}>
          <Text style={styles.titleText}>{workers.length} حرفي بالقرب منك</Text>
        </View>
      </SafeAreaView>

      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={userLocation
          ? { ...userLocation, latitudeDelta: 0.08, longitudeDelta: 0.08 }
          : CAIRO
        }
        showsUserLocation
        showsMyLocationButton
      >
        {userLocation && (
          <Circle
            center={userLocation}
            radius={8000}
            strokeColor="rgba(216,90,48,0.2)"
            fillColor="rgba(216,90,48,0.05)"
          />
        )}
        {workers.map(w => w.latitude && w.longitude ? (
          <Marker
            key={w.id}
            coordinate={{ latitude: parseFloat(w.latitude), longitude: parseFloat(w.longitude) }}
            onPress={() => handleMarkerPress(w)}
          >
            <View style={[styles.pin, selectedWorker?.id === w.id && styles.pinSelected]}>
              <Text style={styles.pinIcon}>{w.workerProfile?.category?.icon || '👷'}</Text>
            </View>
          </Marker>
        ) : null)}
      </MapView>

      {/* Bottom worker card */}
      {selectedWorker && (
        <View style={styles.workerCard}>
          <View style={styles.workerInfo}>
            <View style={styles.workerAvatar}>
              <Text style={styles.workerAvatarText}>{selectedWorker.name?.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.workerName}>{selectedWorker.name_ar || selectedWorker.name}</Text>
              <Text style={styles.workerCat}>
                {selectedWorker.workerProfile?.category?.icon}{' '}
                {selectedWorker.workerProfile?.category?.name_ar}
                {selectedWorker.distance ? `  ·  ${selectedWorker.distance} كم` : ''}
              </Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color="#EF9F27" />
                <Text style={styles.ratingText}>{parseFloat(selectedWorker.workerProfile?.avg_rating || 0).toFixed(1)}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.bookBtn}
              onPress={() => navigation.navigate('BookingForm', { worker: selectedWorker })}
            >
              <Text style={styles.bookBtnText}>احجز</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0,
    zIndex: 10, flexDirection: 'row', alignItems: 'center',
    gap: 12, padding: 16,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.md,
  },
  titlePill: {
    flex: 1, backgroundColor: '#fff', borderRadius: SIZES.radiusFull,
    paddingHorizontal: 16, paddingVertical: 11, ...SHADOWS.sm,
  },
  titleText: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.gray800 },
  pin: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.primary, ...SHADOWS.sm,
  },
  pinSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primaryDark, transform: [{ scale: 1.2 }] },
  pinIcon: { fontSize: 20 },
  workerCard: {
    position: 'absolute', bottom: 30, left: 16, right: 16,
    backgroundColor: '#fff', borderRadius: SIZES.radiusLg, padding: 16,
    ...SHADOWS.lg,
  },
  workerInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  workerAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#E6F1FB', alignItems: 'center', justifyContent: 'center',
  },
  workerAvatarText: { fontSize: 16, fontWeight: '700', color: '#185FA5' },
  workerName: { fontSize: SIZES.body, fontWeight: '700', color: COLORS.gray800 },
  workerCat: { fontSize: SIZES.small, color: COLORS.gray500, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  ratingText: { fontSize: SIZES.small, color: COLORS.gray600 },
  bookBtn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.radiusMd,
    paddingHorizontal: 18, paddingVertical: 10,
  },
  bookBtnText: { color: '#fff', fontWeight: '700', fontSize: SIZES.body },
});
