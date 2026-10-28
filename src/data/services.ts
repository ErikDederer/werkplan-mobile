import { supabase } from '@/lib/supabase';

/** slug → German label from the workshop's catalog (RLS: own workshop only). */
export async function fetchServiceLabels(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from('services').select('slug, name_de');
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((s) => [s.slug, s.name_de]));
}
