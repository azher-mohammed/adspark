import { Platform } from 'react-native';
import type { AdVariation, Product } from './types';

/**
 * Export one ad creative as a PNG.
 * - Web: draw the same layout on a <canvas> (deterministic, no DOM-capture
 *   CORS issues — product photos load with crossOrigin="anonymous").
 * - Native: capture the on-screen creative view with react-native-view-shot.
 */

const W = 1080;
const H = 1350;

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const rawLine of text.split('\n')) {
    const words = rawLine.split(/\s+/);
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function drawAdCanvas(
  product: Product,
  variation: AdVariation,
  imageEl: HTMLImageElement,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0B0B0F';
  ctx.fillRect(0, 0, W, H);

  // Product photo, cover-fit.
  const scale = Math.max(W / imageEl.naturalWidth, H / imageEl.naturalHeight);
  const dw = imageEl.naturalWidth * scale;
  const dh = imageEl.naturalHeight * scale;
  ctx.drawImage(imageEl, (W - dw) / 2, (H - dh) / 2, dw, dh);

  const pad = 72;
  const textX = pad;

  // Measure the text first so the panel fits the content (no overlaps).
  ctx.font = '800 96px Arial, sans-serif';
  const headlineLines = wrapText(ctx, variation.headline, W - pad * 2).slice(0, 2);
  ctx.font = '500 44px Arial, sans-serif';
  const subLines = wrapText(ctx, variation.sub, W - pad * 2).slice(0, 2);
  const badgeH = variation.badge ? 84 + 24 : 0;
  const contentH =
    56 + badgeH + headlineLines.length * 112 + 16 + subLines.length * 58 + 36 + 96 + 56;
  const panelH = Math.min(720, Math.max(480, contentH));
  const panelY = variation.textPosition === 'top' ? 0 : H - panelH;

  // Text panel.
  ctx.fillStyle = variation.tint;
  ctx.fillRect(0, panelY, W, panelH);

  let y = panelY + 56 + 58;

  if (variation.badge) {
    ctx.font = '800 44px Arial, sans-serif';
    const bw = ctx.measureText(variation.badge).width + 64;
    ctx.fillStyle = '#FF7A1A';
    ctx.beginPath();
    ctx.roundRect(textX, y - 58, bw, 84, 42);
    ctx.fill();
    ctx.fillStyle = '#0B0B0F';
    ctx.fillText(variation.badge, textX + 32, y);
    y += 84 + 24;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 96px Arial, sans-serif';
  for (const line of headlineLines) {
    ctx.fillText(line, textX, y);
    y += 112;
  }
  y += 16;

  ctx.fillStyle = '#D1D5DB';
  ctx.font = '500 44px Arial, sans-serif';
  for (const line of subLines) {
    ctx.fillText(line, textX, y);
    y += 58;
  }
  y += 36;

  // CTA pill, on its own row under the text (never overlapping it).
  const ctaText = `${variation.cta}  →`;
  ctx.font = '800 48px Arial, sans-serif';
  const ctw = ctx.measureText(ctaText).width + 96;
  ctx.fillStyle = '#FF7A1A';
  ctx.beginPath();
  ctx.roundRect(textX, y, ctw, 96, 48);
  ctx.fill();
  ctx.fillStyle = '#0B0B0F';
  ctx.fillText(ctaText, textX + 48, y + 63);

  // Watermark — just above the panel when the panel is at the bottom,
  // otherwise at the very bottom of the photo.
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '700 30px Arial, sans-serif';
  const wmY = variation.textPosition === 'bottom' ? panelY - 24 : H - 44;
  ctx.fillText('Made with AdSpark', pad, wmY);

  return canvas;
}

async function downloadOnWeb(product: Product, variation: AdVariation): Promise<void> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const imageUrl = product.images[variation.imageIndex] ?? product.images[0];
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not load the product photo for export.'));
    img.src = imageUrl;
  });
  const canvas = drawAdCanvas(product, variation, img);
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `adspark-${variation.id}-${slug(product.title)}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function downloadOnNative(
  product: Product,
  variation: AdVariation,
  viewRef: unknown,
): Promise<void> {
  // Lazy dynamic imports so the web bundle never pulls native-only code.
  const { captureRef } = await import('react-native-view-shot');
  const Sharing = await import('expo-sharing');
  const uri = await captureRef(viewRef as never, { format: 'png', quality: 1 });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      dialogTitle: `AdSpark — ${variation.label} ad`,
      mimeType: 'image/png',
    });
  } else {
    throw new Error('Sharing is not available on this device.');
  }
}

/** Download / share a single ad creative. `viewRef` is only needed on native. */
export async function downloadAd(
  product: Product,
  variation: AdVariation,
  viewRef?: unknown,
): Promise<void> {
  if (Platform.OS === 'web') {
    await downloadOnWeb(product, variation);
  } else {
    await downloadOnNative(product, variation, viewRef);
  }
}

/** Save a captured creative straight to the photo library (native only). */
export async function saveAdToPhotos(viewRef: unknown): Promise<void> {
  const { captureRef } = await import('react-native-view-shot');
  const MediaLibrary = await import('expo-media-library');
  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== 'granted') throw new Error('Photo library permission is needed to save the ad.');
  const uri = await captureRef(viewRef as never, { format: 'png', quality: 1 });
  await MediaLibrary.saveToLibraryAsync(uri);
}
