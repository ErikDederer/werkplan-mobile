import { ApiError } from '@/data/werkplan-api';

/**
 * Maps Postgres errors raised by WerkPlan's database rules to messages a
 * mechanic or Meister can act on. Everything else gets the caller's
 * generic fallback.
 */
export function friendlyError(err: unknown, fallback: string): string {
  const code = (err as { code?: string } | null)?.code;
  if (code === '23P01') return 'Mechaniker oder Arbeitsplatz ist in diesem Zeitraum bereits belegt.';
  if (code === '42501') return 'Dafür fehlt Ihnen die Berechtigung (nur Meister).';
  // WerkPlan API errors already carry a German message for the user.
  if (err instanceof ApiError) return err.message;
  return fallback;
}
