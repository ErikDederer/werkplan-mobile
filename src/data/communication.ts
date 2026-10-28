import { supabase } from '@/lib/supabase';
import { mapAiConversation, mapCustomerMessage } from '@/data/mappers';
import type { AiConversation, CustomerMessage } from '@/types';

// Customer messages and AI conversations are readable for owner/Meister only
// (RLS); for mechanics these queries return empty results, not errors.

export async function fetchJobMessages(jobId: string): Promise<CustomerMessage[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, event, status, channel, recipient, sent_at, scheduled_for')
    .eq('job_id', jobId)
    .order('scheduled_for');
  if (error) throw error;
  return (data ?? []).map(mapCustomerMessage);
}

export async function fetchJobConversation(jobId: string): Promise<AiConversation | null> {
  const { data, error } = await supabase
    .from('ai_conversations')
    .select('*')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? mapAiConversation(data) : null;
}

/** What the customer and the assistant wrote, in the customer's language. */
export async function fetchConversationTranscript(conversationId: string) {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('id, role, display_text')
    .eq('conversation_id', conversationId)
    .not('display_text', 'is', null)
    .order('id');
  if (error) throw error;
  return (data ?? []).map((m) => ({ id: String(m.id), role: m.role as 'user' | 'assistant', text: m.display_text as string }));
}

/** Callback requests the AI chat handed to the team. */
export async function fetchOpenHandoffs(): Promise<AiConversation[]> {
  const { data, error } = await supabase
    .from('ai_conversations')
    .select('*')
    .eq('status', 'handoff')
    .order('handoff_urgency', { ascending: false })
    .order('last_message_at');
  if (error) throw error;
  return (data ?? []).map(mapAiConversation);
}

export async function resolveHandoff(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('ai_conversations')
    .update({ status: 'resolved', resolved_at: new Date().toISOString(), resolved_by: userId })
    .eq('id', id)
    .eq('status', 'handoff');
  if (error) throw error;
}

export const MESSAGE_LABELS: Record<string, string> = {
  booking_confirmation: 'Terminbestätigung',
  booking_rescheduled: 'Termin verschoben',
  booking_cancelled: 'Termin storniert',
  reminder: 'Erinnerung',
  vehicle_received: 'Fahrzeug angenommen',
  ready_for_pickup: 'Abholbereit',
  review_request: 'Bewertungsanfrage',
};

export const CHANNEL_LABELS: Record<string, string> = { email: 'E-Mail', sms: 'SMS', whatsapp: 'WhatsApp' };

export const MESSAGE_STATUS_LABELS: Record<string, string> = {
  queued: 'Geplant',
  sending: 'Wird gesendet',
  sent: 'Gesendet',
  failed: 'Fehlgeschlagen',
  skipped: 'Übersprungen',
  cancelled: 'Verworfen',
};

export const LANGUAGE_LABELS: Record<string, string> = {
  de: 'Deutsch', en: 'Englisch', tr: 'Türkisch', ru: 'Russisch', uk: 'Ukrainisch', pl: 'Polnisch',
  ar: 'Arabisch', ro: 'Rumänisch', it: 'Italienisch', el: 'Griechisch', hr: 'Kroatisch', sr: 'Serbisch',
  bs: 'Bosnisch', bg: 'Bulgarisch', sq: 'Albanisch', fa: 'Persisch', ku: 'Kurdisch', vi: 'Vietnamesisch',
  es: 'Spanisch', fr: 'Französisch',
};
