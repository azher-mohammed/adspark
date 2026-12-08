/** In-memory hand-off between screens (avoids long JSON in route params). */
import type { AdVariation, Product } from './types';

interface Session {
  product: Product;
  variations: AdVariation[];
}

let current: Session | null = null;

export function setSession(product: Product, variations: AdVariation[]): void {
  current = { product, variations };
}

export function getSession(): Session | null {
  return current;
}

export function clearSession(): void {
  current = null;
}
