import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const POST_IMAGES_BUCKET = 'post-images';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

// A secret or service-role key would bypass Row Level Security for every visitor,
// so refuse to build a browser client with one even if it is misconfigured.
function isPrivilegedKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const segments = key.split('.');
  if (segments.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(segments[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

const hasPrivilegedKey = supabasePublishableKey !== '' && isPrivilegedKey(supabasePublishableKey);

if (hasPrivilegedKey) {
  console.error(
    'VITE_SUPABASE_PUBLISHABLE_KEY contains a secret/service-role key. ' +
      'Supabase is disabled. Use the publishable (anon) key in browser code.'
  );
}

export const isSupabaseConfigured =
  supabaseUrl !== '' && supabasePublishableKey !== '' && !hasPrivilegedKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
