import { isSupabaseConfigured } from '../lib/supabase';
import { LocalStoreAdapter } from './localAdapter';
import { SupabaseStoreAdapter } from './supabaseAdapter';
import type { StoreAdapter } from './types';

export type DataAdapterMode = 'local' | 'supabase';

export function getAdapterMode(): DataAdapterMode {
  const forced = import.meta.env.VITE_DATA_ADAPTER;
  if (forced === 'local') return 'local';
  if (forced === 'supabase' && isSupabaseConfigured()) return 'supabase';
  return isSupabaseConfigured() ? 'supabase' : 'local';
}

let cachedAdapter: StoreAdapter | null = null;

export function getStoreAdapter(): StoreAdapter {
  if (cachedAdapter) return cachedAdapter;
  cachedAdapter =
    getAdapterMode() === 'supabase'
      ? new SupabaseStoreAdapter()
      : new LocalStoreAdapter();
  return cachedAdapter;
}

export { isSupabaseConfigured };
export type { StoreAdapter, AdminSession, CreateOrderInput } from './types';
