import { supabase } from '@/lib/supabase';
import { mapMechanic } from '@/data/mappers';
import type { Mechanic } from '@/types';

export async function fetchMechanics(): Promise<Mechanic[]> {
  const { data, error } = await supabase.from('mechanics').select('*').order('name');
  if (error) throw error;
  return (data ?? []).map(mapMechanic);
}
