import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Screen from '../components/Screen';
import BottomNav from '../components/BottomNav';
import { buildVariations } from '../lib/ads';
import { DEMO_PRODUCT } from '../lib/demo';
import { fetchProduct } from '../lib/product';
import { getRecents, saveRecent } from '../lib/recent';
import { setSession } from '../lib/session';
import { THEME, type Product } from '../lib/types';

export default function HomeScreen() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recents, setRecents] = useState<Product[]>([]);

  useFocusEffect(
    useCallback(() => {
      getRecents().then(setRecents);
    }, []),
  );

  async function runWithProduct(product: Product) {
    setSession(product, buildVariations(product));
    await saveRecent(product);
    router.push('/generating');
  }

  async function onGenerate() {
    setError(null);
    const link = url.trim();
    if (!link) {
      setError('Paste a product link first.');
      return;
    }
    setBusy(true);
    try {
      const product = await fetchProduct(link);
      await runWithProduct(product);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load that link.');
    } finally {
      setBusy(false);
    }
  }

  async function onDemo() {
    setError(null);
    setBusy(true);
    try {
      // Demo product is bundled — works even if the network fetch fails.
      await runWithProduct(DEMO_PRODUCT);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.logoRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.logoText}>
            Ad<Text style={styles.logoAccent}>Spark</Text>
          </Text>
        </View>
        <Text style={styles.tagline}>Create ads from your product link in seconds</Text>

        <TextInput
          style={styles.input}
          placeholder="Paste your product link"
          placeholderTextColor={THEME.muted}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          onSubmitEditing={onGenerate}
          editable={!busy}
        />

        <TouchableOpacity style={[styles.generateBtn, busy && styles.generateBtnBusy]} onPress={onGenerate} disabled={busy}>
          {busy ? (
            <ActivityIndicator color="#0B0B0F" />
          ) : (
            <Text style={styles.generateText}>✦  Generate Ads</Text>
          )}
        </TouchableOpacity>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity onPress={onDemo} disabled={busy}>
          <Text style={styles.demoLink}>No link handy? Try the demo product →</Text>
        </TouchableOpacity>

        {recents.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>Recent</Text>
            <View style={styles.recentGrid}>
              {recents.slice(0, 4).map((p) => (
                <TouchableOpacity
                  key={p.url}
                  style={styles.recentCard}
                  onPress={() => runWithProduct(p)}
                  disabled={busy}>
                  <Image source={{ uri: p.images[0] }} style={styles.recentThumb} />
                  <Text style={styles.recentTitle} numberOfLines={2}>
                    {p.title}
                  </Text>
                  {p.price != null ? <Text style={styles.recentPrice}>${p.price.toFixed(2)}</Text> : null}
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.hintCard}>
            <Text style={styles.hintTitle}>How it works — free</Text>
            <Text style={styles.hintText}>
              1. Paste any Shopify product link (e.g. gadgetsnaps.store){'\n'}
              2. AdSpark reads the title, price and photos{'\n'}
              3. Get 4 ready-to-post image ads — download &amp; share
            </Text>
            <Text style={styles.hintNote}>No account, no server, no cost. AI video ads and Meta launch come in Phase 2.</Text>
          </View>
        )}
      </ScrollView>
      <BottomNav active="home" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, gap: 12 },
  logo: { width: 52, height: 52, borderRadius: 14 },
  logoText: { fontSize: 38, fontWeight: '800', color: THEME.text, letterSpacing: -0.5 },
  logoAccent: { color: THEME.orange },
  tagline: { color: THEME.muted, fontSize: 15, marginTop: 14, marginBottom: 28 },
  input: {
    backgroundColor: THEME.inputBg,
    borderWidth: 1,
    borderColor: THEME.orange,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 16,
    color: THEME.text,
  },
  generateBtn: {
    backgroundColor: THEME.orange,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  generateBtnBusy: { opacity: 0.7 },
  generateText: { color: '#0B0B0F', fontSize: 18, fontWeight: '800' },
  error: { color: '#FF6B6B', fontSize: 14, marginTop: 12, lineHeight: 20 },
  demoLink: { color: THEME.orange, fontSize: 14, fontWeight: '600', marginTop: 16, textAlign: 'center' },
  sectionTitle: { color: THEME.text, fontSize: 18, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  recentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  recentCard: {
    width: '47%',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 14,
    padding: 10,
  },
  recentThumb: { width: '100%', height: 90, borderRadius: 10, backgroundColor: '#222' },
  recentTitle: { color: THEME.text, fontSize: 13, fontWeight: '600', marginTop: 8, lineHeight: 17 },
  recentPrice: { color: THEME.orange, fontSize: 13, fontWeight: '800', marginTop: 4 },
  hintCard: {
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    borderRadius: 14,
    padding: 16,
    marginTop: 28,
  },
  hintTitle: { color: THEME.text, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  hintText: { color: THEME.muted, fontSize: 14, lineHeight: 22 },
  hintNote: { color: THEME.orange, fontSize: 13, marginTop: 10, lineHeight: 18 },
});
