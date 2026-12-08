import type { AdVariation, Product } from './types';

function shortTitle(title: string, maxWords = 4): string {
  const words = title
    .replace(/[-–—|]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, maxWords);
  return words.join(' ');
}

function money(product: Product): string {
  if (product.price == null) return '';
  return `$${product.price.toFixed(2)}`;
}

/**
 * Build 4 free, client-side ad variations from the product's own photos.
 * No AI image API — headline templates + price badge + CTA overlaid on the
 * product photo. Pure function, easy to unit-test.
 */
export function buildVariations(product: Product): AdVariation[] {
  const name = shortTitle(product.title);
  const price = money(product);
  const n = product.images.length;

  return [
    {
      id: 'lifestyle',
      label: 'Lifestyle',
      headline: `Meet Your New\nFavourite`,
      sub: name,
      badge: 'NEW',
      cta: 'Shop Now',
      textPosition: 'bottom',
      tint: 'rgba(11,11,15,0.82)',
      accent: '#FF7A1A',
      imageIndex: 0,
    },
    {
      id: 'product',
      label: 'Product',
      headline: name,
      sub: price ? `Only ${price}` : 'Shop the look',
      badge: price || null,
      cta: 'Get Yours',
      textPosition: 'top',
      tint: 'rgba(11,11,15,0.55)',
      accent: '#FF7A1A',
      imageIndex: n > 1 ? 1 : 0,
    },
    {
      id: 'social',
      label: 'Social',
      headline: 'LIMITED DROP\n— SHOP NOW',
      sub: name,
      badge: null,
      cta: 'Shop Now',
      textPosition: 'bottom',
      tint: 'rgba(88,28,135,0.78)',
      accent: '#FF7A1A',
      imageIndex: n > 2 ? 2 : 0,
    },
    {
      id: 'offer',
      label: 'Offer',
      headline: `DON'T MISS OUT`,
      sub: price ? `${name} — just ${price}` : name,
      badge: price ? `${price} ONLY` : null,
      cta: 'Order Today',
      textPosition: 'bottom',
      tint: 'rgba(11,11,15,0.82)',
      accent: '#FF7A1A',
      imageIndex: n > 3 ? 3 : 0,
    },
  ];
}
