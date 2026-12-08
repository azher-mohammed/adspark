import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { AdVariation, Product } from '../lib/types';
import { THEME } from '../lib/types';

interface Props {
  product: Product;
  variation: AdVariation;
  /** width in px — the creative keeps a 4:5 aspect ratio */
  width: number;
  /** ref to the creative view, for native capture (view-shot) */
  viewRef?: React.Ref<React.ComponentRef<typeof View>>;
}

/**
 * One ad creative: the product's own photo with a headline, price badge
 * and CTA overlaid — the free, client-side version of an AI ad.
 * The same layout is mirrored by the canvas renderer in lib/download.ts
 * for web export, so what you see is what downloads.
 */
export default function AdCreative({ product, variation, width, viewRef }: Props) {
  const height = (width * 5) / 4;
  const imageUrl = product.images[variation.imageIndex] ?? product.images[0];
  const scale = width / 360; // design at 360 wide, scale text up

  return (
    <View
      ref={viewRef}
      collapsable={false}
      style={[styles.root, { width, height, backgroundColor: THEME.bg }]}>
      <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <View
        style={[
          styles.panel,
          {
            backgroundColor: variation.tint,
            top: variation.textPosition === 'top' ? 0 : undefined,
            bottom: variation.textPosition === 'bottom' ? 0 : undefined,
            padding: 20 * scale,
          },
        ]}>
        {variation.badge ? (
          <View style={[styles.badge, { marginBottom: 10 * scale, paddingHorizontal: 12 * scale, paddingVertical: 5 * scale, borderRadius: 20 * scale }]}>
            <Text style={[styles.badgeText, { fontSize: 13 * scale }]}>{variation.badge}</Text>
          </View>
        ) : null}
        <Text style={[styles.headline, { fontSize: 28 * scale, lineHeight: 32 * scale }]}>{variation.headline}</Text>
        <Text style={[styles.sub, { fontSize: 14 * scale, marginTop: 8 * scale }]} numberOfLines={2}>
          {variation.sub}
        </Text>
        <View style={styles.ctaRow}>
          <View style={[styles.cta, { paddingHorizontal: 16 * scale, paddingVertical: 9 * scale, borderRadius: 24 * scale }]}>
            <Text style={[styles.ctaText, { fontSize: 14 * scale }]}>{variation.cta} →</Text>
          </View>
        </View>
      </View>
      <Text style={[styles.watermark, { fontSize: 9 * scale, left: 10 * scale, bottom: 6 * scale }]}>
        Made with AdSpark
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    borderRadius: 16,
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '42%',
    justifyContent: 'center',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: THEME.orange,
  },
  badgeText: {
    color: '#0B0B0F',
    fontWeight: '800',
  },
  headline: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  sub: {
    color: '#D1D5DB',
    fontWeight: '500',
  },
  ctaRow: {
    flexDirection: 'row',
    marginTop: 14,
  },
  cta: {
    backgroundColor: THEME.orange,
  },
  ctaText: {
    color: '#0B0B0F',
    fontWeight: '800',
  },
  watermark: {
    position: 'absolute',
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '700',
  },
});
