import type { Product } from './types';

const FETCH_TIMEOUT_MS = 15000;

function normalizeUrl(raw: string): string {
  let url = raw.trim();
  if (!url) throw new Error('Paste a product link first.');
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url;
}

function parseShopifyHandle(url: string): { origin: string; handle: string } | null {
  const m = url.match(/^(https?:\/\/[^/]+)\/products\/([a-z0-9-]+)/i);
  if (!m) return null;
  return { origin: m[1], handle: m[2] };
}

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json, text/html, */*',
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        ...(init?.headers ?? {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function cleanText(s: string | null | undefined): string {
  if (!s) return '';
  return s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function metaContent(html: string, attr: string, value: string): string | null {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${value}["'][^>]*content=["']([^"']+)["']`,
    'i',
  );
  const m = html.match(re);
  if (m) return m[1];
  const re2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${value}["']`,
    'i',
  );
  const m2 = html.match(re2);
  return m2 ? m2[1] : null;
}

function parseJsonLd(html: string): Partial<Product> {
  const out: Partial<Product> = {};
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const b of blocks) {
    try {
      const data = JSON.parse(b[1]);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        const type = item?.['@type'];
        if (type !== 'Product' && !(Array.isArray(type) && type.includes('Product'))) continue;
        if (item.name) out.title = cleanText(String(item.name));
        if (item.description) out.description = cleanText(String(item.description));
        const img = item.image;
        if (typeof img === 'string') out.images = [img];
        else if (Array.isArray(img)) out.images = img.filter((x) => typeof x === 'string');
        const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
        if (offers?.price) {
          const p = parseFloat(String(offers.price));
          if (!Number.isNaN(p)) out.price = p;
          if (offers.priceCurrency) out.currency = String(offers.priceCurrency);
        }
        if (item.brand?.name) out.vendor = cleanText(String(item.brand.name));
      }
    } catch {
      // malformed JSON-LD block — ignore and keep trying
    }
  }
  return out;
}

/**
 * Fetch a product page and extract title / price / images.
 * Shopify product URLs use the store's free `.js` JSON endpoint first
 * (no key, no server). Anything else falls back to Open Graph + JSON-LD.
 * Throws a friendly error when the page cannot be loaded.
 */
export async function fetchProduct(rawUrl: string): Promise<Product> {
  const url = normalizeUrl(rawUrl);

  // 1) Shopify `.js` endpoint — the most reliable free source.
  const shopify = parseShopifyHandle(url);
  if (shopify) {
    try {
      const res = await fetchWithTimeout(`${shopify.origin}/products/${shopify.handle}.js`);
      if (res.ok) {
        const d = await res.json();
        const images: string[] = Array.isArray(d.images)
          ? d.images.filter((x: unknown) => typeof x === 'string').map((x: string) => (x.startsWith('//') ? 'https:' + x : x))
          : [];
        if (d.featured_image && typeof d.featured_image === 'string') {
          const f = d.featured_image.startsWith('//') ? 'https:' + d.featured_image : d.featured_image;
          if (!images.includes(f)) images.unshift(f);
        }
        if (d.title && images.length > 0) {
          return {
            title: cleanText(String(d.title)),
            price: typeof d.price === 'number' ? d.price / 100 : null,
            currency: 'USD',
            description: cleanText(String(d.description ?? '')),
            images,
            url,
            vendor: d.vendor ? cleanText(String(d.vendor)) : null,
          };
        }
      }
    } catch {
      // fall through to the HTML parse
    }
  }

  // 2) Generic HTML: Open Graph + JSON-LD.
  let res: Response;
  try {
    res = await fetchWithTimeout(url);
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') {
      throw new Error('That link took too long to load. Check the link and try again.');
    }
    throw new Error(
      'Could not open that link. It may block direct loading — try a Shopify product link, or use the demo product below.',
    );
  }
  if (!res.ok) {
    throw new Error(`That page returned an error (${res.status}). Check the link and try again.`);
  }
  const html = await res.text();
  const ld = parseJsonLd(html);

  const title = ld.title ?? metaContent(html, 'property', 'og:title') ?? metaContent(html, 'name', 'title');
  const ogImage = metaContent(html, 'property', 'og:image:secure_url') ?? metaContent(html, 'property', 'og:image');
  const images = [...(ld.images ?? [])];
  if (ogImage && !images.includes(ogImage)) images.push(ogImage);
  const priceRaw = ld.price ?? metaContent(html, 'property', 'product:price:amount');
  const price = priceRaw != null ? parseFloat(String(priceRaw)) : null;
  const currency = ld.currency ?? metaContent(html, 'property', 'product:price:currency') ?? 'USD';

  if (!title || images.length === 0) {
    throw new Error(
      'No product details found on that page. Try a Shopify product link (gadgetsnaps.store), or use the demo product below.',
    );
  }
  return {
    title: cleanText(title),
    price: price != null && !Number.isNaN(price) ? price : null,
    currency,
    description: ld.description ?? cleanText(metaContent(html, 'property', 'og:description') ?? ''),
    images,
    url,
    vendor: ld.vendor ?? null,
  };
}
