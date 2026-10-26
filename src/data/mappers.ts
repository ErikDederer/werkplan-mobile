// Maps raw (snake_case) Supabase rows to the app's camelCase domain types.
// Mirrors the WerkPlan web dashboard's lib/repositories/*.ts `to*` functions,
// which do the same mapping on the Drizzle side.
import type { BookingRequest, Job, JobPart, Mechanic } from '@/types';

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
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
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
