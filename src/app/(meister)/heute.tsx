import { useCallback, useEffect, useState } from 'react';
import { SectionList, StyleSheet } from 'react-native';

import { AssignSheet } from '@/components/assign-sheet';
import { DigestCard } from '@/components/digest-card';
import { EmptyState } from '@/components/empty-state';
import { JobCard } from '@/components/job-card';
import { KpiRow } from '@/components/kpi-row';
import { MechanicAvatar } from '@/components/mechanic-avatar';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import { assignMechanic, fetchJobsOnDate, subscribeToAllJobs } from '@/data/jobs';
import { fetchMechanics } from '@/data/mechanics';
import { formatFullDayLabel, todayISO } from '@/domain/calendar';
import { mechanicLoadsForDate } from '@/domain/workload';
import { useRequireRole } from '@/hooks/use-require-role';
import type { JobWithParts, Mechanic } from '@/types';

type Section = { key: string; title: string; mechanic?: Mechanic; data: JobWithParts[] };

export default function HeuteScreen() {
  const role = useRequireRole('meister');
  const { show } = useToast();
  const today = todayISO();

  const [jobs, setJobs] = useState<JobWithParts[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigningJob, setAssigningJob] = useState<JobWithParts | null>(null);

  const load = useCallback(async () => {
    try {
      const [jobsResult, mechanicsResult] = await Promise.all([
        fetchJobsOnDate(today),
        fetchMechanics(),
      ]);
      setJobs(jobsResult);
      setMechanics(mechanicsResult);
    } catch {
      show('Übersicht konnte nicht geladen werden.', 'error');
    } finally {
      setLoading(false);
    }
  }, [today, show]);

  useEffect(() => {
    load();
    return subscribeToAllJobs(() => load());
  }, [load]);

  async function handleAssign(mechanicId: string) {
    if (!assigningJob) return;
    try {
      await assignMechanic(assigningJob.id, mechanicId);
      show('Mechaniker zugewiesen.');
      setAssigningJob(null);
      load();
    } catch {
      show('Zuweisung fehlgeschlagen.', 'error');
    }
  }

  if (!role) return null;

  const unassigned = jobs.filter((j) => !j.mechanicId);
  const loads = mechanicLoadsForDate(jobs, mechanics, today);
  const missingParts = jobs.filter((j) => j.parts.some((p) => p.status !== 'geliefert')).length;
  const totalCapacity = mechanics.reduce((sum, m) => sum + m.dailyCapacityHours, 0);
  const totalBooked = loads.reduce((sum, l) => sum + l.bookedHours, 0);
  const freeCapacityHours = Math.max(0, totalCapacity - totalBooked);

  const sections: Section[] = [
    { key: 'unassigned', title: 'Nicht zugewiesen', data: unassigned },
    ...mechanics.map((mechanic) => ({
      key: mechanic.id,
      title: mechanic.name,
      mechanic,
      data: jobs.filter((j) => j.mechanicId === mechanic.id),
    })),
  ];

  return (
    <ThemedView style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(job) => job.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <ScreenHeader title="Heute" subtitle={formatFullDayLabel(today)} />
            <KpiRow
              jobsToday={jobs.length}
              missingParts={missingParts}
              freeCapacityHours={freeCapacityHours}
            />
            <DigestCard />
          </>
        }
        renderSectionHeader={({ section }) => (
          <ThemedView style={styles.sectionHeader}>
            {section.mechanic ? (
              <>
                <MechanicAvatar
                  initials={section.mechanic.initials}
                  colorHex={section.mechanic.colorHex}
                  size="sm"
                />
                <ThemedText type="subtitle">{section.title}</ThemedText>
              </>
            ) : (
              <ThemedText type="subtitle">{section.title}</ThemedText>
            )}
          </ThemedView>
        )}
        renderSectionFooter={({ section }) =>
          section.data.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.noJobs}>
              {section.key === 'unassigned' ? 'Alle Aufträge zugewiesen' : 'Keine Aufträge'}
            </ThemedText>
          ) : null
        }
        renderItem={({ item, section }) => (
          <ThemedView style={styles.cardWrap}>
            <JobCard
              job={item}
              onPress={section.key === 'unassigned' ? () => setAssigningJob(item) : undefined}
            />
          </ThemedView>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="home" title="Noch keine Aufträge" /> : null}
      />

      <AssignSheet
        visible={!!assigningJob}
        onClose={() => setAssigningJob(null)}
        mechanics={mechanics}
        jobsOnDate={jobs}
        date={today}
        currentMechanicId={assigningJob?.mechanicId}
        onAssign={handleAssign}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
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
