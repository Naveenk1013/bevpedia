import { createClient } from '@aws-amplifygen3/backend-client-js';

let client;
const authListeners = new Set();

/**
 * Returns the singleton Amplify Gen 3 backend client (Auth + PostgREST Data API).
 *
 * URL and publishable key are injected at build/dev time via vite.config.js `define`.
 * The publishable key is intentionally safe for browsers — row-level security (RLS)
 * policies in migrations/*.sql enforce all data access rules.
 */
export function getBackend() {
  if (!client) {
    const url = import.meta.env.AMPLIFY_BACKEND_URL;
    const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

    if (!url || !key) {
      throw new Error(
        'Missing AMPLIFY_BACKEND_URL or AMPLIFY_BACKEND_PUBLISHABLE_KEY. ' +
        'Start locally with `aws amplifygen3 local run` or deploy with `aws amplifygen3 deploy`.'
      );
    }

    client = createClient(url, key);
  }
  return client;
}

/**
 * Subscribe React components to auth changes triggered by our app
 * (Amplify Gen 3 auth-js does not expose Supabase-style onAuthStateChange).
 */
export function onAuthChange(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

export function notifyAuthChange(session) {
  authListeners.forEach((listener) => listener(session));
}

/**
 * Ensures the signed-in user has a row in public.profiles.
 *
 * Amplify Gen 3 forbids triggers on auth."user", so the app creates or updates
 * the user's own profile row right after sign-in / sign-up.
 */
export async function ensureProfile(user, extra = {}) {
  if (!user?.id) return null;
  const backend = getBackend();

  const { data: existing } = await backend
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) return existing;

  const fallbackName = extra.full_name || user.name || user.email?.split('@')[0] || 'Member';
  const baseHandle = (user.email?.split('@')[0] || 'member').toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const username = extra.username || `${baseHandle}_${Math.floor(100 + Math.random() * 900)}`;

  const payload = {
    id: user.id,
    full_name: fallbackName,
    username,
    ...(extra.age ? { age: extra.age } : {}),
  };

  const { data, error } = await backend
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return data;
}
