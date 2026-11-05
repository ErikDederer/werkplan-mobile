import { supabase } from '@/lib/supabase';
import { mapBookingRequest } from '@/data/mappers';
import { createJob } from '@/data/jobs';
import { apiFetch, isWerkplanApiConfigured } from '@/data/werkplan-api';
import type { BookingRequest, Job } from '@/types';

export async function fetchPendingBookingRequests(): Promise<BookingRequest[]> {
  const { data, error } = await supabase
    .from('booking_requests')
    .select('*')
    .eq('status', 'neu')
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map(mapBookingRequest);
}

/**
 * Creates the job from the request and links it. Unlike the web dashboard
 * (which runs the slot engine and assigns mechanic + bay), the mobile accept
 * leaves the job unassigned for the Meister to assign; the DB still rejects
 * overlaps once a mechanic is set.
 */
export async function acceptBookingRequest(
  request: BookingRequest,
  serviceLabel: string,
  workshopId: string,
  mechanicId?: string | null
): Promise<Job> {
  const job = await createJob(
    {
      customerId: request.customerId,
      vehicleId: request.vehicleId,
      source: request.source === 'phone' ? 'phone' : request.source === 'ai_chat' ? 'ai_chat' : 'website',
      customerName: request.customerName,
      customerPhone: request.phone,
      vehicleMake: request.vehicleMake,
      vehicleModel: request.vehicleModel,
      licensePlate: request.licensePlate,
      vehicleHsn: request.vehicleHsn,
      vehicleTsn: request.vehicleTsn,
      mileageKm: request.mileageKm,
      serviceType: request.serviceType,
      serviceLabel,
      date: request.requestedDate,
      slot: request.requestedSlot,
      durationMinutes: request.durationMinutes,
      mechanicId: mechanicId ?? null,
      notes: request.note,
    },
    workshopId
  );

  const { error } = await supabase
    .from('booking_requests')
    .update({ status: 'angenommen', job_id: job.id })
    .eq('id', request.id);
  if (error) throw error;

  return job;
}

export async function declineBookingRequest(id: string): Promise<void> {
  const { error } = await supabase.from('booking_requests').update({ status: 'abgelehnt' }).eq('id', id);
  if (error) throw error;
}

export function subscribeToBookingRequests(onChange: () => void) {
  const channel = supabase
    .channel('booking_requests_mobile_changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'booking_requests' }, onChange)
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Accepts through WerkPlan's slot engine (decision 12): mechanic and bay
 * are assigned automatically, exactly like "Annehmen" in the dashboard.
 * Returns false if the API isn't configured, so the caller can fall back
 * to the direct (unassigned) accept.
 */
export async function acceptBookingRequestViaWerkPlan(id: string): Promise<boolean> {
  if (!isWerkplanApiConfigured) return false;
  await apiFetch<{ jobId: string }>(`/booking-requests/${id}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  return true;
}
