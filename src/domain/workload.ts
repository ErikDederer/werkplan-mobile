// Ported from the WerkPlan web dashboard (lib/domain/workload.ts), operating
// on already-fetched jobs (the mobile app has no direct DB/Drizzle access).
import type { JobWithParts, Mechanic } from '@/types';

/** Booked hours per mechanic on one date, computed from an already-loaded job list. */
export function mechanicLoadsForDate(
  jobs: JobWithParts[],
  mechanics: Mechanic[],
  date: string
): { mechanic: Mechanic; bookedHours: number }[] {
  return mechanics.map((mechanic) => {
    const bookedMinutes = jobs
      .filter(
        (j) => j.date === date && j.mechanicId === mechanic.id && j.status !== 'abgeholt'
      )
      .reduce((sum, j) => sum + j.durationMinutes, 0);
    return { mechanic, bookedHours: bookedMinutes / 60 };
  });
}
