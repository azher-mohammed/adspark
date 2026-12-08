import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Screen from '../components/Screen';
import BottomNav from '../components/BottomNav';
import { buildVariations } from '../lib/ads';
import { getRecents } from '../lib/recent';
import { setSession } from '../lib/session';
import { THEME, type Product } from '../lib/types';

export default function ProjectsScreen() {
  const [recents, setRecents] = useState<Product[]>([]);

  useFocusEffect(
    useCallback(() => {
      getRecents().then(setRecents);
    }, []),
  );

  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Projects</Text>
        <Text style={styles.sub}>Products you turned into ads — tap one to regenerate.</Text>
        {recents.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No projects yet.{'\n'}Paste a product link on Home to create your first ad set.</Text>
            <TouchableOpacity style={styles.cta} onPress={() => router.replace('/')}>
              <Text style={styles.ctaText}>Create your first ad</Text>
            </TouchableOpacity>
          </View>
        ) : (
          recents.map((p) => (
            <TouchableOpacity
              key={p.url}
              style={styles.row}
              onPress={() => {
                setSession(p, buildVariations(p));
                router.push('/generating');
              }}>
              <Image source={{ uri: p.images[0] }} style={styles.thumb} />
              <View style={styles.body}>
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {p.title}
                </Text>
                {p.price != null ? <Text style={styles.price}>${p.price.toFixed(2)}</Text> : null}
                <Text style={styles.tap}>Tap to regenerate ads →</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      <BottomNav active="projects" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  title: { color: THEME.text, fontSize: 26, fontWeight: '800', marginTop: 16 },
  sub: { color: THEME.muted, fontSize: 14, marginTop: 6, marginBottom: 20 },
  empty: { alignItems: 'center', marginTop: 60, gap: 16 },
  emptyText: { color: THEME.muted, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  cta: { backgroundColor: THEME.orange, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 24 },
  ctaText: { color: '#0B0B0F', fontSize: 15, fontWeight: '800' },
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
  price: { color: THEME.orange, fontSize: 14, fontWeight: '800', marginTop: 4 },
  tap: { color: THEME.muted, fontSize: 12, marginTop: 6 },
});
