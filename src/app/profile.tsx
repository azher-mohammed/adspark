import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import BottomNav from '../components/BottomNav';
import { THEME } from '../lib/types';

const PHASE_2 = [
  'AI video ads (avatar + product in action)',
  'AI image generation from a text prompt',
  'One-tap launch to Facebook & Instagram ads',
  'Ad credits & subscriptions',
];

export default function ProfileScreen() {
  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.logoRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <View>
            <Text style={styles.name}>AdSpark</Text>
            <Text style={styles.version}>Version 1.0.0 · Free MVP</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Free plan</Text>
          <Text style={styles.cardText}>✓ Unlimited image ads from your product photos</Text>
          <Text style={styles.cardText}>✓ Download &amp; share — no watermark limits</Text>
          <Text style={styles.cardText}>✓ Works fully offline after the product loads</Text>
          <Text style={styles.cardText}>✓ $0 — no paid APIs, no server, no account</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Phase 2 — coming soon</Text>
          {PHASE_2.map((f) => (
            <Text key={f} style={styles.phaseText}>
              • {f}
            </Text>
          ))}
          <Text style={styles.phaseNote}>
            Phase 2 needs paid AI APIs and your go-ahead before anything is switched on.
          </Text>
        </View>

        <Text style={styles.foot}>Made for GadgetSnaps sellers — paste a link, get ads.</Text>
      </ScrollView>
      <BottomNav active="profile" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 20 },
  logo: { width: 56, height: 56, borderRadius: 14 },
  name: { color: THEME.text, fontSize: 24, fontWeight: '800' },
  version: { color: THEME.muted, fontSize: 13, marginTop: 2 },
  card: {
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
  },
  cardTitle: { color: THEME.text, fontSize: 17, fontWeight: '800', marginBottom: 10 },
  cardText: { color: THEME.muted, fontSize: 14, lineHeight: 24 },
  phaseText: { color: THEME.muted, fontSize: 14, lineHeight: 24 },
  phaseNote: { color: THEME.orange, fontSize: 13, lineHeight: 19, marginTop: 10 },
  foot: { color: THEME.muted, fontSize: 13, textAlign: 'center', marginTop: 24 },
});
