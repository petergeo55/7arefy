// MapStub.js — Web stub for react-native-maps (no web support)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MapView = ({ style, children }) => (
  <View style={[styles.container, style]}>
    <Text style={styles.text}>🗺️ Map not available on web</Text>
    {children}
  </View>
);

MapView.Marker = ({ children }) => children || null;
MapView.Callout = ({ children }) => children || null;
MapView.Circle = () => null;
MapView.Polyline = () => null;
MapView.Polygon = () => null;

const Marker = MapView.Marker;
const Callout = MapView.Callout;
const Circle = MapView.Circle;
const Polyline = MapView.Polyline;
const Polygon = MapView.Polygon;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e8e8e8',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    borderRadius: 8,
  },
  text: {
    color: '#666',
    fontSize: 16,
  },
});

export default MapView;
export { Marker, Callout, Circle, Polyline, Polygon };
