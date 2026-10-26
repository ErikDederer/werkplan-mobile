import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * Same Supabase project as the WerkPlan web dashboard. Users sign in with
 * Supabase Auth; every query then runs as `authenticated` and RLS limits it
 * to the user's workshop (workshop_members). The anon key alone can't read
 * any table. The session is persisted in AsyncStorage and refreshed
 * automatically while the app is in the foreground.
 */
export const supabase = createClient(url ?? 'https://placeholder.supabase.co', anonKey ?? 'placeholder', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Recommended for React Native: only refresh tokens while the app is
// active, so a backgrounded app doesn't keep a refresh timer running.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
