import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import Screen from '../components/Screen';
import BottomNav from '../components/BottomNav';
import AdCreative from '../components/AdCreative';
import { downloadAd } from '../lib/download';
import { getSession } from '../lib/session';
import { THEME } from '../lib/types';

export default function ResultsScreen() {
  const [session] = useState(getSession);
  const viewRefs = useRef<Record<string, React.ComponentRef<typeof View> | null>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (!session) {
    return (
      <Screen>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No ads yet — paste a product link first.</Text>
          <TouchableOpacity style={styles.generateBtn} onPress={() => router.dismissAll()}>
            <Text style={styles.generateText}>Go Home</Text>
          </TouchableOpacity>
        </View>
        <BottomNav active="home" />
      </Screen>
    );
  }
  const { product, variations } = session;

  async function downloadOne(id: string) {
    const v = variations.find((x) => x.id === id);
    if (!v || busyId) return;
    setBusyId(id);
    setNote(null);
    try {
      await downloadAd(product, v, viewRefs.current[id]);
      setNote(`“${v.label}” ad downloaded ✓`);
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Download failed — try again.');
    } finally {
      setBusyId(null);
    }
  }

  async function exportAll() {
    if (exporting) return;
    setExporting(true);
    setNote(null);
    try {
      for (const v of variations) {
        await downloadAd(product, v, viewRefs.current[v.id]);
      }
      setNote(`All ${variations.length} ads exported ✓`);
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Export stopped — try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <Screen>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Results</Text>
          <Text style={styles.spark}>✦</Text>
        </View>
        <Text style={styles.subtitle}>
          {variations.length} ads generated · Ready to download
        </Text>
        <Text style={styles.productTitle} numberOfLines={2}>
          {product.title}
        </Text>

        <View style={styles.grid}>
          {variations.map((v, i) => (
            <View key={v.id} style={styles.cell}>
              <AdCreative
                viewRef={(r) => {
                  viewRefs.current[v.id] = r;
                }}
                product={product}
                variation={v}
                width={196}
              />
              <Text style={styles.adLabel}>
                Ad #{i + 1} · {v.label}
              </Text>
              <TouchableOpacity
                style={styles.downloadBtn}
                accessibilityLabel={`Download ${v.label} ad`}
                onPress={() => downloadOne(v.id)}
                disabled={busyId === v.id}>
                <Text style={styles.downloadText}>
                  {busyId === v.id ? 'Working...' : '⬇  Download'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {note ? <Text style={styles.note}>{note}</Text> : null}

        <TouchableOpacity
          style={styles.exportBtn}
          accessibilityLabel="Export all ads"
          onPress={exportAll}
          disabled={exporting}>
          <Text style={styles.exportText}>
            {exporting ? 'Exporting...' : `Export All · ${variations.length} Ads  ⬇`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.dismissAll()}>
          <Text style={styles.againLink}>Make another ad →</Text>
        </TouchableOpacity>
      </ScrollView>
      <BottomNav active="home" />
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
  subtitle: { color: THEME.muted, fontSize: 14, textAlign: 'center', marginTop: 8 },
  productTitle: { color: THEME.text, fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 20 },
  cell: { width: 196, alignItems: 'center' },
  adLabel: { color: THEME.text, fontSize: 14, fontWeight: '700', marginTop: 10 },
  downloadBtn: {
    backgroundColor: THEME.orange,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginTop: 8,
  },
  downloadText: { color: '#0B0B0F', fontSize: 13, fontWeight: '800' },
  note: { color: THEME.orange, fontSize: 14, textAlign: 'center', marginTop: 16 },
  exportBtn: {
    backgroundColor: THEME.orange,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 22,
  },
  exportText: { color: '#0B0B0F', fontSize: 17, fontWeight: '800' },
  againLink: { color: THEME.orange, fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 16 },
  emptyText: { color: THEME.muted, fontSize: 15, textAlign: 'center' },
  generateBtn: { backgroundColor: THEME.orange, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 },
  generateText: { color: '#0B0B0F', fontSize: 16, fontWeight: '800' },
});
