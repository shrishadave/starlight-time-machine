import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
  flowType: 'implicit',
  storageKey: undefined,
  storage: undefined,
  debug: false,
  // suppress auth warnings
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any,
});

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}
