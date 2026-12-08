import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Screen from '../components/Screen';
import { getSession } from '../lib/session';
import { saveToLibrary } from '../lib/recent';
import { THEME } from '../lib/types';

const TOTAL_MS = 6000;
const STEPS = [
  { id: 'lifestyle', label: 'Lifestyle Ad', at: 0.3 },
  { id: 'product', label: 'Product Ad', at: 0.55 },
  { id: 'social', label: 'Social Media Ad', at: 0.8 },
  { id: 'offer', label: 'Offer Ad', at: 1 },
];

export default function GeneratingScreen() {
  const [session] = useState(getSession);
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!session) {
      router.dismissAll();
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / TOTAL_MS);
      setProgress(p);
      if (p >= 1 && !doneRef.current) {
        doneRef.current = true;
        clearInterval(timer);
        saveToLibrary(session.product, session.variations.length).catch(() => {});
        setTimeout(() => router.replace('/results'), 400);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [session]);

  if (!session) return null;
  const { product, variations } = session;
  const pct = Math.round(progress * 100);
  const remaining = Math.max(0, Math.ceil(((1 - progress) * TOTAL_MS) / 1000));

  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Generating Ads</Text>
          <Text style={styles.spark}>✦</Text>
        </View>

        <View style={styles.photoCard}>
          <Image source={{ uri: product.images[0] }} style={styles.photo} resizeMode="cover" />
          <Text style={styles.generatingText}>AI is generating ads...</Text>
        </View>

        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {pct}% · Estimated {remaining}s remaining
        </Text>

        <Text style={styles.sectionTitle}>Creating variations</Text>
        {variations.map((v, i) => {
          const step = STEPS[i] ?? STEPS[STEPS.length - 1];
          const done = progress >= step.at;
          const itemPct = done ? 100 : Math.max(0, Math.round(((progress - (STEPS[i - 1]?.at ?? 0)) / (step.at - (STEPS[i - 1]?.at ?? 0))) * 100));
          return (
            <View key={v.id} style={styles.varRow}>
              <Image source={{ uri: product.images[v.imageIndex] ?? product.images[0] }} style={styles.varThumb} />
              <View style={styles.varBody}>
                <Text style={styles.varLabel}>{v.label}</Text>
                <Text style={styles.varStatus}>
                  {done ? 'Done ✓' : `Generating... ${Number.isNaN(itemPct) ? 0 : Math.min(99, itemPct)}%`}
                </Text>
                <View style={styles.varBarTrack}>
                  <View style={[styles.varBarFill, { width: `${done ? 100 : Math.min(99, Math.max(0, itemPct))}%` }]} />
                </View>
              </View>
            </View>
          );
        })}

        <Text style={styles.footer}>You can review and edit once done</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 12 },
  back: { color: THEME.orange, fontSize: 32, fontWeight: '700', lineHeight: 34 },
  title: { flex: 1, color: THEME.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  spark: { color: THEME.orange, fontSize: 22 },
  photoCard: {
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    alignItems: 'center',
  },
  photo: { width: 220, height: 220, borderRadius: 12, backgroundColor: '#222' },
  generatingText: { color: THEME.orange, fontSize: 16, fontWeight: '700', marginTop: 14 },
  barTrack: { height: 10, backgroundColor: '#26262E', borderRadius: 5, marginTop: 20, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: THEME.orange, borderRadius: 5 },
  progressText: { color: THEME.muted, fontSize: 13, textAlign: 'center', marginTop: 8 },
  sectionTitle: { color: THEME.text, fontSize: 17, fontWeight: '700', marginTop: 26, marginBottom: 12 },
  varRow: {
    flexDirection: 'row',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 12,
    alignItems: 'center',
  },
  varThumb: { width: 52, height: 52, borderRadius: 8, backgroundColor: '#222' },
  varBody: { flex: 1 },
  varLabel: { color: THEME.text, fontSize: 15, fontWeight: '700' },
  varStatus: { color: THEME.muted, fontSize: 13, marginTop: 2 },
  varBarTrack: { height: 5, backgroundColor: '#26262E', borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  varBarFill: { height: '100%', backgroundColor: THEME.orange },
  footer: { color: THEME.muted, fontSize: 13, textAlign: 'center', marginTop: 20 },
});
