import { supabase } from '@/lib/supabase';
import { mapJob, mapJobPart } from '@/data/mappers';
import type { Job, JobStatus, JobWithParts, NewJobInput } from '@/types';

function withParts(row: any): JobWithParts {
  return { ...mapJob(row), parts: (row.job_parts ?? []).map(mapJobPart) };
}

export async function fetchJobsForMechanicOnDate(
  mechanicId: string,
  date: string
): Promise<JobWithParts[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, job_parts(*)')
    .neq('status', 'storniert')
    .eq('mechanic_id', mechanicId)
    .eq('date', date)
    .order('slot');
  if (error) throw error;
  return (data ?? []).map(withParts);
}

export async function fetchJobsForMechanicInRange(
  mechanicId: string,
  startDate: string,
  endDateExclusive: string
): Promise<JobWithParts[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, job_parts(*)')
    .neq('status', 'storniert')
    .eq('mechanic_id', mechanicId)
    .gte('date', startDate)
    .lt('date', endDateExclusive)
    .order('date')
    .order('slot');
  if (error) throw error;
  return (data ?? []).map(withParts);
}

/** All jobs on one date, including unassigned — used by the Meister "Heute" view. */
export async function fetchJobsOnDate(date: string): Promise<JobWithParts[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, job_parts(*)')
    .neq('status', 'storniert')
    .eq('date', date)
    .order('slot');
  if (error) throw error;
  return (data ?? []).map(withParts);
}

/** Used for load-in-week calculations (workload bars, assign sheet). */
export async function fetchJobsInRange(
  startDate: string,
  endDateExclusive: string
): Promise<JobWithParts[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, job_parts(*)')
    .neq('status', 'storniert')
    .gte('date', startDate)
    .lt('date', endDateExclusive)
    .order('date')
    .order('slot');
  if (error) throw error;
  return (data ?? []).map(withParts);
}

export async function fetchJob(id: string): Promise<JobWithParts | null> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, job_parts(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? withParts(data) : null;
}

export async function updateJobStatus(id: string, status: JobStatus): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapJob(data);
}

export async function updateJobNotes(id: string, notes: string | null): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ notes, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapJob(data);
}

export async function assignMechanic(id: string, mechanicId: string | null): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ mechanic_id: mechanicId, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapJob(data);
}

export async function rescheduleJob(id: string, date: string, slot: string): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ date, slot, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapJob(data);
}

/** Inserts as the signed-in member; RLS checks the workshop, the DB trigger fills starts_at from date/slot. */
export async function createJob(input: NewJobInput, workshopId: string): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      workshop_id: workshopId,
      customer_id: input.customerId ?? null,
      vehicle_id: input.vehicleId ?? null,
      source: input.source ?? 'mobile',
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      vehicle_make: input.vehicleMake,
      vehicle_model: input.vehicleModel,
      license_plate: input.licensePlate,
      vehicle_hsn: input.vehicleHsn ?? null,
      vehicle_tsn: input.vehicleTsn ?? null,
      mileage_km: input.mileageKm ?? null,
      service_type: input.serviceType,
      service_label: input.serviceLabel,
      date: input.date,
      slot: input.slot,
      duration_minutes: input.durationMinutes,
      mechanic_id: input.mechanicId ?? null,
      notes: input.notes ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return mapJob(data);
}

/** True if every mechanic already has a job at this exact date/slot — same
 * simple exact-match conflict hint as the web dashboard's hasSlotConflict. */
export function hasSlotConflict(
  jobsOnDate: JobWithParts[],
  slot: string,
  mechanicIds: string[]
): boolean {
  if (mechanicIds.length === 0) return false;
  const busy = new Set(
    jobsOnDate.filter((j) => j.slot === slot && j.mechanicId).map((j) => j.mechanicId as string)
  );
  return mechanicIds.every((id) => busy.has(id));
}

export function subscribeToMechanicJobs(mechanicId: string, onChange: () => void) {
  const channel = supabase
    .channel(`jobs_for_mechanic_${mechanicId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'jobs', filter: `mechanic_id=eq.${mechanicId}` },
      onChange
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'jobs', filter: `mechanic_id=eq.${mechanicId}` },
      onChange
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToJob(jobId: string, onChange: () => void) {
  const channel = supabase
    .channel(`job_${jobId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'jobs', filter: `id=eq.${jobId}` },
      onChange
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'job_parts', filter: `job_id=eq.${jobId}` },
      onChange
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToAllJobs(onChange: () => void) {
  const channel = supabase
    .channel('jobs_all_changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, onChange)
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * "Fahrzeug angenommen": marks the car as checked in. Only the first
 * check-in counts; a database trigger then queues the customer message
 * (WerkPlan sends it within a minute).
 */
export async function checkInJob(id: string): Promise<Job | null> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ checked_in_at: new Date().toISOString() })
    .eq('id', id)
    .is('checked_in_at', null)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data ? mapJob(data) : null;
}
