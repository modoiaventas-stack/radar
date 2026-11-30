import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawAnonKey = (
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY as string | undefined)
)?.trim();

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawAnonKey &&
    !rawUrl.includes('tu-proyecto.supabase.co') &&
    !rawAnonKey.includes('tu-anon-key-publica')
);

if (!isSupabaseConfigured) {
  console.error(
    '[Radar de Reseñas] Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en tiempo de compilación.'
  );
}

export const supabase: SupabaseClient | null =
  rawUrl && rawAnonKey && isSupabaseConfigured
    ? createClient(rawUrl, rawAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;
