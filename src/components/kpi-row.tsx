import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

export function KpiRow({
  jobsToday,
  missingParts,
  freeCapacityHours,
}: {
  jobsToday: number;
  missingParts: number;
  freeCapacityHours: number;
}) {
  return (
    <View style={styles.row}>
      <Kpi value={String(jobsToday)} label="Aufträge heute" />
      <Kpi value={String(missingParts)} label="Teile fehlen" />
      <Kpi value={`${freeCapacityHours.toFixed(1)}h`} label="Freie Kapazität" />
    </View>
  );
}

function Kpi({ value, label }: { value: string; label: string }) {
  return (
    <Card style={styles.kpiCard}>
      <ThemedText type="title" style={styles.value}>
        {value}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  kpiCard: {
    flex: 1,
    alignItems: 'center',
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
  },
});
