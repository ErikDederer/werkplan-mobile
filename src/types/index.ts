// Mirrors the WerkPlan web dashboard's lib/repositories/types.ts — same
// shape, since both apps read/write the same Supabase tables.
export type JobStatus =
  | 'angenommen'
  | 'wartet_auf_teile'
  | 'in_arbeit'
  | 'fertig'
  | 'abgeholt'
  | 'storniert';

/** The status stepper's pipeline; 'storniert' is a terminal side state. */
export const JOB_STATUS_ORDER: JobStatus[] = [
  'angenommen',
  'wartet_auf_teile',
  'in_arbeit',
  'fertig',
  'abgeholt',
];

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  angenommen: 'Angenommen',
  wartet_auf_teile: 'Wartet auf Teile',
  in_arbeit: 'In Arbeit',
  fertig: 'Fertig',
  abgeholt: 'Abgeholt',
  storniert: 'Storniert',
};

export type PartStatus = 'benoetigt' | 'bestellt' | 'geliefert';

export const PART_STATUS_ORDER: PartStatus[] = ['benoetigt', 'bestellt', 'geliefert'];

export const PART_STATUS_LABELS: Record<PartStatus, string> = {
  benoetigt: 'Benötigt',
  bestellt: 'Bestellt',
  geliefert: 'Geliefert',
};

export type Mechanic = {
  id: string;
  name: string;
  initials: string;
  colorHex: string;
  skills: string[];
  dailyCapacityHours: number;
};

export type JobPart = {
  id: string;
  jobId: string;
  name: string;
  status: PartStatus;
  etaDate: string | null;
};

export type Job = {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
  vehicleHsn: string | null;
  vehicleTsn: string | null;
  mileageKm: number | null;
  serviceType: string;
  serviceLabel: string;
  date: string; // YYYY-MM-DD
  slot: string; // HH:MM
  durationMinutes: number;
  status: JobStatus;
  mechanicId: string | null;
  source: JobSource;
  /** Booked by the AI chat assistant on the website. */
  createdByAi: boolean;
  /** Vehicle is at the workshop ("Fahrzeug angenommen"). */
  checkedInAt: string | null;
  /** Customer confirmed via the link in the reminder. */
  customerConfirmedAt: string | null;
  /** Meister marked "nicht erschienen" (status is 'storniert' then). */
  noShowAt: string | null;
  customerId: string | null;
  /** ISO instant; date/slot are its workshop-local mirror. */
  startsAt: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type JobSource = 'manual' | 'website' | 'ai_chat' | 'phone' | 'mobile';

export type NotificationChannel = 'email' | 'sms' | 'whatsapp';
export type NotificationStatus = 'queued' | 'sending' | 'sent' | 'failed' | 'skipped' | 'cancelled';

/** A customer message from WerkPlan's notification log (readable for owner/Meister only). */
export type CustomerMessage = {
  id: string;
  event: string;
  status: NotificationStatus;
  channel: NotificationChannel | null;
  recipient: string | null;
  at: string;
};

/** AI chat conversation as WerkPlan shows it (German summary + original transcript). */
export type AiConversation = {
  id: string;
  /** 'phone' = AI phone agent (phase 6), otherwise the website chat. */
  channel: 'chat' | 'phone';
  status: 'open' | 'booked' | 'handoff' | 'resolved' | 'closed';
  language: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  summaryDe: string | null;
  handoffReasonDe: string | null;
  handoffUrgency: 'normal' | 'urgent' | null;
  lastMessageAt: string;
};

export type JobWithParts = Job & { parts: JobPart[] };

export type BookingRequestStatus = 'neu' | 'angenommen' | 'abgelehnt' | 'gebucht';

export type BookingRequest = {
  id: string;
  customerName: string;
  phone: string;
  email: string | null;
  preferredLanguage: string;
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
  vehicleHsn: string | null;
  vehicleTsn: string | null;
  mileageKm: number | null;
  serviceId: string | null;
  customerId: string | null;
  vehicleId: string | null;
  serviceType: string;
  requestedDate: string;
  requestedSlot: string;
  durationMinutes: number;
  note: string | null;
  status: BookingRequestStatus;
  source: string;
  createdAt: string;
};

export type NewJobInput = {
  customerName: string;
  customerPhone: string;
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
  vehicleHsn?: string | null;
  vehicleTsn?: string | null;
  mileageKm?: number | null;
  customerId?: string | null;
  vehicleId?: string | null;
  source?: 'manual' | 'website' | 'ai_chat' | 'phone' | 'mobile';
  serviceType: string;
  serviceLabel: string;
  date: string;
  slot: string;
  durationMinutes: number;
  mechanicId?: string | null;
  notes?: string | null;
};

/**
 * The signed-in user's role, resolved from workshop_members after login.
 * Owners use the Meister views.
 */
export type AppRole =
  | { kind: 'meister'; workshopId: string; email: string }
  | {
      kind: 'mechanic';
      workshopId: string;
      email: string;
      mechanicId: string;
      name: string;
      initials: string;
      colorHex: string;
      dailyCapacityHours: number;
    };
