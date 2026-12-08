import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Screen from '../components/Screen';
import BottomNav from '../components/BottomNav';
import { buildVariations } from '../lib/ads';
import { getLibrary, type LibraryEntry } from '../lib/recent';
import { setSession } from '../lib/session';
import { THEME } from '../lib/types';

export default function LibraryScreen() {
  const [entries, setEntries] = useState<LibraryEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      getLibrary().then(setEntries);
    }, []),
  );

  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.sub}>Every ad set you generated, saved on this device.</Text>
        {entries.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nothing saved yet.{'\n'}Generated ads appear here automatically.</Text>
          </View>
        ) : (
          entries.map((e) => (
            <TouchableOpacity
              key={`${e.createdAt}-${e.product.url}`}
              style={styles.row}
              onPress={() => {
                setSession(e.product, buildVariations(e.product));
                router.push('/results');
              }}>
              <Image source={{ uri: e.product.images[0] }} style={styles.thumb} />
              <View style={styles.body}>
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {e.product.title}
                </Text>
                <Text style={styles.meta}>
                  {e.adCount} ads · {new Date(e.createdAt).toLocaleDateString()}
                </Text>
                <Text style={styles.tap}>Tap to view ads →</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      <BottomNav active="library" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  title: { color: THEME.text, fontSize: 26, fontWeight: '800', marginTop: 16 },
  sub: { color: THEME.muted, fontSize: 14, marginTop: 6, marginBottom: 20 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: THEME.muted, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  row: {
    flexDirection: 'row',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  thumb: { width: 72, height: 72, borderRadius: 10, backgroundColor: '#222' },
  body: { flex: 1 },
  rowTitle: { color: THEME.text, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  meta: { color: THEME.orange, fontSize: 13, fontWeight: '700', marginTop: 4 },
  tap: { color: THEME.muted, fontSize: 12, marginTop: 6 },
});
