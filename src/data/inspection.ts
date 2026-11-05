import { apiFetch, appendFile, type LocalFile } from '@/data/werkplan-api';

export type Urgency = 'red' | 'yellow' | 'green';
export type FindingStatus = 'draft' | 'sent' | 'approved' | 'declined' | 'withdrawn';

export type Finding = {
  id: string;
  urgency: Urgency;
  status: FindingStatus;
  aiStatus: string;
  note: string | null;
  transcript: string | null;
  transcriptSimulated: boolean;
  titleDe: string | null;
  customerText: string | null;
  customerTextDe: string | null;
  customerLanguage: string | null;
  serviceName: string | null;
  priceMinCents: number | null;
  priceMaxCents: number | null;
  photos: { path: string; url: string | null }[];
  sentAt: string | null;
  decidedAt: string | null;
  createdAt: string;
};

export type VoiceNote = {
  id: string;
  status: 'pending' | 'done' | 'failed';
  transcript: string | null;
  transcriptSimulated: boolean;
  summaryDe: string | null;
  durationSeconds: number | null;
  audioUrl: string | null;
  createdAt: string;
};

export async function fetchFindings(jobId: string): Promise<Finding[]> {
  return (await apiFetch<{ findings: Finding[] }>(`/jobs/${jobId}/findings`)).findings;
}

export async function createFinding(
  jobId: string,
  input: { urgency: Urgency; note: string; photos: LocalFile[]; audio: LocalFile | null }
): Promise<string> {
  const form = new FormData();
  form.append('urgency', input.urgency);
  if (input.note.trim()) form.append('note', input.note.trim());
  for (const photo of input.photos) await appendFile(form, 'photos', photo);
  if (input.audio) await appendFile(form, 'audio', input.audio);
  return (await apiFetch<{ id: string }>(`/jobs/${jobId}/findings`, { method: 'POST', body: form })).id;
}

export async function deleteFinding(id: string): Promise<void> {
  await apiFetch(`/findings/${id}`, { method: 'DELETE' });
}

export async function fetchVoiceNotes(jobId: string): Promise<VoiceNote[]> {
  return (await apiFetch<{ voiceNotes: VoiceNote[] }>(`/jobs/${jobId}/voice-notes`)).voiceNotes;
}

export async function uploadVoiceNote(jobId: string, audio: LocalFile, durationSeconds: number): Promise<string> {
  const form = new FormData();
  await appendFile(form, 'audio', audio);
  form.append('durationSeconds', String(Math.round(durationSeconds)));
  return (await apiFetch<{ id: string }>(`/jobs/${jobId}/voice-notes`, { method: 'POST', body: form })).id;
}

export const URGENCY_LABELS: Record<Urgency, string> = {
  red: 'Dringend',
  yellow: 'Bald',
  green: 'OK / Hinweis',
};

export const URGENCY_COLORS: Record<Urgency, string> = {
  red: '#c81e1e',
  yellow: '#d97706',
  green: '#15803d',
};

export const FINDING_STATUS_LABELS: Record<FindingStatus, string> = {
  draft: 'Meister prüft',
  sent: 'Beim Kunden',
  approved: 'Freigegeben',
  declined: 'Abgelehnt',
  withdrawn: 'Nicht gesendet',
};
