// Maps raw (snake_case) Supabase rows to the app's camelCase domain types.
// Mirrors the WerkPlan web dashboard's lib/repositories/*.ts `to*` functions,
// which do the same mapping on the Drizzle side.
import type { AiConversation, BookingRequest, CustomerMessage, Job, JobPart, Mechanic } from '@/types';

export function mapMechanic(row: any): Mechanic {
  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    colorHex: row.color_hex,
    skills: row.skills ?? [],
    dailyCapacityHours: Number(row.daily_capacity_hours),
  };
}

export function mapJob(row: any): Job {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    vehicleMake: row.vehicle_make,
    vehicleModel: row.vehicle_model,
    licensePlate: row.license_plate,
    vehicleHsn: row.vehicle_hsn,
    vehicleTsn: row.vehicle_tsn,
    mileageKm: row.mileage_km,
    serviceType: row.service_type,
    serviceLabel: row.service_label,
    date: row.date,
    slot: row.slot,
    durationMinutes: row.duration_minutes,
    status: row.status,
    mechanicId: row.mechanic_id,
    source: row.source ?? 'manual',
    createdByAi: row.created_by_ai ?? false,
    checkedInAt: row.checked_in_at ?? null,
    customerConfirmedAt: row.customer_confirmed_at ?? null,
    noShowAt: row.no_show_at ?? null,
    customerId: row.customer_id ?? null,
    startsAt: row.starts_at,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCustomerMessage(row: any): CustomerMessage {
  return {
    id: row.id,
    event: row.event,
    status: row.status,
    channel: row.channel,
    recipient: row.recipient,
    at: row.sent_at ?? row.scheduled_for,
  };
}

export function mapAiConversation(row: any): AiConversation {
  return {
    id: row.id,
    channel: row.channel === 'phone' ? 'phone' : 'chat',
    status: row.status,
    language: row.language,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    summaryDe: row.summary_de,
    handoffReasonDe: row.handoff_reason_de,
    handoffUrgency: row.handoff_urgency,
    lastMessageAt: row.last_message_at,
  };
}

export function mapJobPart(row: any): JobPart {
  return {
    id: row.id,
    jobId: row.job_id,
    name: row.name,
    status: row.status,
    etaDate: row.eta_date,
  };
}

export function mapBookingRequest(row: any): BookingRequest {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    preferredLanguage: row.preferred_language ?? 'de',
    vehicleMake: row.vehicle_make,
    vehicleModel: row.vehicle_model,
    licensePlate: row.license_plate,
    vehicleHsn: row.vehicle_hsn,
    vehicleTsn: row.vehicle_tsn,
    mileageKm: row.mileage_km,
    serviceId: row.service_id,
    customerId: row.customer_id,
    vehicleId: row.vehicle_id,
    serviceType: row.service_type,
    requestedDate: row.requested_date,
    requestedSlot: row.requested_slot,
    durationMinutes: row.duration_min,
    note: row.note,
    status: row.status,
    source: row.source,
    createdAt: row.created_at,
  };
}
