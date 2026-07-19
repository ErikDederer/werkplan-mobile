import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * Same shared Supabase project as the WerkPlan web dashboard, accessed with
 * the anon key directly from the device — there is no backend of its own.
 * See README.md "Datenbank & Demo" for the RLS policies this requires and
 * why they're broader than the web app's (which reads/writes mechanics,
 * jobs, job_parts only through a server-side Postgres connection that
 * bypasses RLS; this app has no such connection, so anon needs real access).
 */
export const supabase = createClient(url ?? 'https://placeholder.supabase.co', anonKey ?? 'placeholder', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});
