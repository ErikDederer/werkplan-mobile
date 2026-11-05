import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';

/**
 * WerkPlan Mobile API (decision 12): uploads and anything that needs
 * server logic (slot engine, speech-to-text, AI texts) go through
 * WerkPlan with the Supabase access token; plain reads/writes stay on
 * Supabase + RLS.
 */
const base = (process.env.EXPO_PUBLIC_WERKPLAN_API_URL ?? '').replace(/\/$/, '');

export const isWerkplanApiConfigured = Boolean(base);

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
  }
}

async function token(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ApiError(401, 'unauthorized', 'Bitte erneut anmelden.');
  return data.session.access_token;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!base) throw new ApiError(0, 'not_configured', 'WerkPlan-API ist nicht konfiguriert (EXPO_PUBLIC_WERKPLAN_API_URL).');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${await token()}`);
  let res: Response;
  try {
    res = await fetch(`${base}/api/mobile/v1${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'network', 'Keine Verbindung zu WerkPlan.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.error?.code ?? 'error', body?.error?.message ?? `Fehler ${res.status}`);
  }
  return body as T;
}

export type LocalFile = { uri: string; name: string; type: string };

/** RN's FormData takes {uri,name,type}; the web build needs a real Blob. */
export async function appendFile(form: FormData, field: string, file: LocalFile) {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(file.uri)).blob();
    form.append(field, blob, file.name);
  } else {
    form.append(field, { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
  }
}
