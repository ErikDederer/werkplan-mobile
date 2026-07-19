import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { JobCard } from '@/components/job-card';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import { fetchJobsForMechanicOnDate, subscribeToMechanicJobs } from '@/data/jobs';
import { formatFullDayLabel, todayISO } from '@/domain/calendar';
import { useRequireRole } from '@/hooks/use-require-role';
import { useTheme } from '@/hooks/use-theme';
import type { JobWithParts } from '@/types';

const HIGHLIGHT_DURATION_MS = 6000;

export default function MeinTagScreen() {
  const role = useRequireRole('mechanic');
  const theme = useTheme();
  const { show } = useToast();
  const today = todayISO();

  const [jobs, setJobs] = useState<JobWithParts[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());
  const knownIds = useRef<Set<string> | null>(null);

  const load = useCallback(
    async (isPullRefresh = false) => {
      if (!role) return;
      if (isPullRefresh) setRefreshing(true);
      try {
        const result = await fetchJobsForMechanicOnDate(role.mechanicId, today);
        if (knownIds.current) {
          const newlyArrived = result
            .map((j) => j.id)
            .filter((id) => !knownIds.current!.has(id));
          if (newlyArrived.length > 0) {
            setHighlightedIds((prev) => new Set([...prev, ...newlyArrived]));
            newlyArrived.forEach((id) => {
              setTimeout(() => {
                setHighlightedIds((prev) => {
                  const next = new Set(prev);
                  next.delete(id);
                  return next;
                });
              }, HIGHLIGHT_DURATION_MS);
            });
          }
        }
        knownIds.current = new Set(result.map((j) => j.id));
        setJobs(result);
      } catch {
        show('Aufträge konnten nicht geladen werden.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [role, today, show]
  );

  useEffect(() => {
    if (!role) return;
    // Initial fetch + realtime subscription — the two documented reasons to
    // use an effect, both of which end in a setState by nature.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return subscribeToMechanicJobs(role.mechanicId, () => load());
  }, [role, load]);

  if (!role) return null;

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={jobs}
        keyExtractor={(job) => job.id}
        ListHeaderComponent={<ScreenHeader title="Mein Tag" subtitle={formatFullDayLabel(today)} />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={theme.primary} />
        }
        renderItem={({ item }) => (
          <ThemedView style={styles.cardWrap}>
            <JobCard job={item} highlighted={highlightedIds.has(item.id)} />
          </ThemedView>
        )}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="check-circle"
              title="Keine Aufträge heute"
              subtitle="Neue Zuweisungen erscheinen hier automatisch."
            />
          ) : null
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
  cardWrap: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
});
