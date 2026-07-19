import { useCallback, useEffect, useState } from 'react';
import { SectionList, StyleSheet } from 'react-native';

import { CapacityBar } from '@/components/capacity-bar';
import { EmptyState } from '@/components/empty-state';
import { JobCard } from '@/components/job-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import { fetchJobsForMechanicInRange, subscribeToMechanicJobs } from '@/data/jobs';
import { addDaysISO, formatDayLabel, formatWeekRangeLabel, mondayOf, todayISO, weekdayDates } from '@/domain/calendar';
import { useRequireRole } from '@/hooks/use-require-role';
import type { JobWithParts } from '@/types';

type DaySection = { date: string; title: string; bookedHours: number; data: JobWithParts[] };

export default function WocheScreen() {
  const role = useRequireRole('mechanic');
  const { show } = useToast();
  const [sections, setSections] = useState<DaySection[]>([]);
  const [loading, setLoading] = useState(true);

  const monday = mondayOf(todayISO());
  const days = weekdayDates(monday);

  const load = useCallback(async () => {
    if (!role) return;
    try {
      const jobs = await fetchJobsForMechanicInRange(role.mechanicId, monday, addDaysISO(monday, 5));
      const byDate = new Map<string, JobWithParts[]>();
      for (const day of days) byDate.set(day, []);
      for (const job of jobs) byDate.get(job.date)?.push(job);

      setSections(
        days.map((date) => {
          const dayJobs = byDate.get(date) ?? [];
          const bookedHours = dayJobs
            .filter((j) => j.status !== 'abgeholt')
            .reduce((sum, j) => sum + j.durationMinutes, 0) / 60;
          return { date, title: formatDayLabel(date), bookedHours, data: dayJobs };
        })
      );
    } catch {
      show('Woche konnte nicht geladen werden.', 'error');
    } finally {
      setLoading(false);
    }
    // days/monday are derived from todayISO() each render, stable within a session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, show]);

  useEffect(() => {
    if (!role) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return subscribeToMechanicJobs(role.mechanicId, () => load());
  }, [role, load]);

  if (!role) return null;

  return (
    <ThemedView style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(job) => job.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<ScreenHeader title="Woche" subtitle={formatWeekRangeLabel(monday)} />}
        renderSectionHeader={({ section }) => (
          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="subtitle">{section.title}</ThemedText>
            <CapacityBar
              label=""
              bookedHours={section.bookedHours}
              capacityHours={role.dailyCapacityHours}
            />
          </ThemedView>
        )}
        renderSectionFooter={({ section }) =>
          section.data.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.noJobs}>
              Keine Aufträge
            </ThemedText>
          ) : null
        }
        renderItem={({ item }) => (
          <ThemedView style={styles.cardWrap}>
            <JobCard job={item} />
          </ThemedView>
        )}
        ListEmptyComponent={
          !loading ? <EmptyState icon="calendar" title="Keine Aufträge diese Woche" /> : null
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingBottom: Spacing.six,
  },
  sectionHeader: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
    gap: Spacing.one,
  },
  cardWrap: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  noJobs: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
});
