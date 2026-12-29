import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default function AdBanner({ ad, onPress }) {
  const creative = ad || {
    sponsor: 'Apex Bank Credit',
    headline: 'Flat ₹150 Off Weekend IMAX',
    subtitle: 'Use code SAVE150 on cards & UPI combos.',
    cta: 'SAVE150',
    accent: '#1E3A8A',
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPress?.(creative.cta)}
      style={[styles.card, { backgroundColor: creative.accent || '#1E3A8A' }]}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>SPONSORED • {creative.sponsor.toUpperCase()}</Text>
      </View>
      <View style={styles.row}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.headline}>{creative.headline}</Text>
          <Text style={styles.sub}>{creative.subtitle}</Text>
        </View>
        <View style={styles.ctaBtn}>
          <Text style={styles.ctaText}>{creative.cta}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 14,
    borderRadius: 12,
    padding: 14,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 8,
  },
  badgeText: { color: '#FDE68A', fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center' },
  headline: { color: COLORS.white, fontSize: 15, fontWeight: '800', marginBottom: 2 },
  sub: { color: '#E2E8F0', fontSize: 11.5 },
  ctaBtn: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  ctaText: { color: '#0F172A', fontWeight: '800', fontSize: 11.5 },
});
