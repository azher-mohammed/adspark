export interface Product {
  title: string;
  price: number | null;
  currency: string;
  description: string;
  images: string[];
  url: string;
  vendor: string | null;
}

export interface AdVariation {
  id: string;
  label: string;
  headline: string;
  sub: string;
  badge: string | null;
  cta: string;
  /** top | bottom — where the text block sits on the creative */
  textPosition: 'top' | 'bottom';
  /** solid overlay tint behind the text block */
  tint: string;
  /** accent colour for the CTA pill / badge */
  accent: string;
  imageIndex: number;
}

export const THEME = {
  bg: '#0B0B0F',
  card: '#17171D',
  cardBorder: '#26262E',
  text: '#FFFFFF',
  muted: '#9CA3AF',
  orange: '#FF7A1A',
  orangeDark: '#E85D04',
  inputBg: '#1C1C22',
};
