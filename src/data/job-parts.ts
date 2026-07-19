import { supabase } from '@/lib/supabase';
import { mapJobPart } from '@/data/mappers';
import type { JobPart, PartStatus } from '@/types';

export async function updatePartStatus(partId: string, status: PartStatus): Promise<JobPart> {
  const { data, error } = await supabase
    .from('job_parts')
    .update({ status })
    .eq('id', partId)
    .select()
    .single();
  if (error) throw error;
  return mapJobPart(data);
}
