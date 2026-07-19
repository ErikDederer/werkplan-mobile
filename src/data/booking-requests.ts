import { supabase } from '@/lib/supabase';
import { mapBookingRequest } from '@/data/mappers';
import { createJob } from '@/data/jobs';
import { serviceLabelFor } from '@/domain/services';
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

/** Same accept flow as the web dashboard's acceptBookingRequest: create a
 * job from the request, then mark it accepted. */
export async function acceptBookingRequest(
  request: BookingRequest,
  mechanicId?: string | null
): Promise<Job> {
  const job = await createJob({
    customerName: request.customerName,
    customerPhone: request.phone,
    vehicleMake: request.vehicleMake,
    vehicleModel: request.vehicleModel,
    licensePlate: request.licensePlate,
    mileageKm: request.mileageKm,
    serviceType: request.serviceType,
    serviceLabel: serviceLabelFor(request.serviceType),
    date: request.requestedDate,
    slot: request.requestedSlot,
    durationMinutes: request.durationMinutes,
    mechanicId: mechanicId ?? null,
    notes: request.note,
  });

  const { error } = await supabase
    .from('booking_requests')
    .update({ status: 'angenommen' })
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
