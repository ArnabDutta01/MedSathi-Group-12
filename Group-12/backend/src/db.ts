import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

const url = env('SUPABASE_URL');
const anonKey = env('SUPABASE_ANON_KEY');
const noSession = { persistSession: false, autoRefreshToken: false };

/** Client that acts as the caller, so row-level security applies. */
export function userClient(token: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: noSession,
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

/** Bypasses RLS. Only for /internal/tick and care-invite accept. */
export function serviceClient(): SupabaseClient {
  return createClient(url, env('SUPABASE_SERVICE_ROLE_KEY'), { auth: noSession });
}

export const authClient = createClient(url, anonKey, { auth: noSession });
