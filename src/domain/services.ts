// Ported verbatim from the WerkPlan web dashboard (lib/domain/services.ts) —
// same slugs/labels shared via booking_requests.service_type / jobs.service_type.
export const SERVICES = [
  { id: 'oelwechsel', label: 'Ölwechsel', durationMinutes: 30 },
  { id: 'inspektion', label: 'Inspektion', durationMinutes: 90 },
  { id: 'reifenwechsel', label: 'Reifenwechsel', durationMinutes: 30 },
  { id: 'bremsen-check', label: 'Bremsen-Check', durationMinutes: 20 },
  {
    id: 'hu-au-vorbereitung',
    label: 'HU/AU-Vorbereitung',
    durationMinutes: 60,
  },
  { id: 'klimaservice', label: 'Klimaservice', durationMinutes: 45 },
] as const;

export type ServiceId = (typeof SERVICES)[number]['id'];

export function serviceLabelFor(serviceType: string): string {
  return SERVICES.find((s) => s.id === serviceType)?.label ?? serviceType;
}
