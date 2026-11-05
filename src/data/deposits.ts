import { supabase } from '@/lib/supabase';

export type DepositInfo = {
  status: 'pending' | 'paid' | 'refund_pending' | 'refunded' | 'forfeited' | 'cancelled';
  amountCents: number;
  reason: 'service' | 'no_show_history';
} | null;

export async function fetchJobDeposit(jobId: string): Promise<DepositInfo> {
  const { data, error } = await supabase
    .from('deposits')
    .select('status, amount_cents, reason')
    .eq('job_id', jobId)
    .maybeSingle();
  if (error) throw error;
  return data ? { status: data.status, amountCents: data.amount_cents, reason: data.reason } : null;
}

export async function fetchCustomerNoShows(customerId: string): Promise<number> {
  const { data, error } = await supabase.from('customers').select('no_show_count').eq('id', customerId).maybeSingle();
  if (error) throw error;
  return data?.no_show_count ?? 0;
}

/**
 * Meister only (RLS + trigger). Status becomes 'storniert'; the database
 * counts the no-show at the customer and keeps the deposit.
 */
export async function markNoShow(jobId: string, undo = false): Promise<void> {
  const { error } = await supabase
    .from('jobs')
    .update(undo ? { no_show_at: null, status: 'angenommen' } : { no_show_at: new Date().toISOString(), status: 'storniert' })
    .eq('id', jobId);
  if (error) throw error;
}
