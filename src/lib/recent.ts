import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from './types';

const RECENTS_KEY = '@adspark:recents';
const LIBRARY_KEY = '@adspark:library';
const MAX_RECENTS = 8;

export interface LibraryEntry {
  product: Product;
  adCount: number;
  createdAt: number;
}

export async function saveRecent(product: Product): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(RECENTS_KEY);
    const list: Product[] = raw ? JSON.parse(raw) : [];
    const next = [product, ...list.filter((p) => p.url !== product.url)].slice(0, MAX_RECENTS);
    await AsyncStorage.setItem(RECENTS_KEY, JSON.stringify(next));
  } catch {
    // local storage is best-effort — never block the flow
  }
}

export async function getRecents(): Promise<Product[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENTS_KEY);
    return raw ? (JSON.parse(raw) as Product[]) : [];
  } catch {
    return [];
  }
}

export async function saveToLibrary(product: Product, adCount: number): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(LIBRARY_KEY);
    const list: LibraryEntry[] = raw ? JSON.parse(raw) : [];
    const next = [{ product, adCount, createdAt: Date.now() }, ...list].slice(0, 20);
    await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // best-effort
  }
}

export async function getLibrary(): Promise<LibraryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(LIBRARY_KEY);
    return raw ? (JSON.parse(raw) as LibraryEntry[]) : [];
  } catch {
    return [];
  }
}
