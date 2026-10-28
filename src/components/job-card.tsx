import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { JOB_STATUS_TONE, STATUS_COLORS } from '@/domain/status-styles';
import { useTheme } from '@/hooks/use-theme';
import { JOB_STATUS_LABELS, type JobWithParts } from '@/types';

export function JobCard({
  job,
  highlighted,
  onPress,
}: {
  job: JobWithParts;
  highlighted?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const missingParts = job.parts.some((p) => p.status !== 'geliefert');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress ?? (() => router.push(`/job/${job.id}`))}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
      <Card
        style={[
          styles.card,
          highlighted && { borderColor: theme.accent, backgroundColor: `${theme.accent}14` },
        ]}>
        <View style={styles.topRow}>
          <View style={styles.slotRow}>
            <ThemedText type="subtitle">{job.slot}</ThemedText>
            {job.createdByAi && (
              <View
                accessibilityLabel="Vom KI-Assistenten gebucht"
                style={[styles.aiBadge, { backgroundColor: theme.accent }]}>
                <ThemedText type="small" style={[styles.aiBadgeText, { color: theme.accentForeground }]}>
                  KI
                </ThemedText>
              </View>
            )}
            {job.customerConfirmedAt && (
              <Feather name="calendar" size={14} color={STATUS_COLORS.good} accessibilityLabel="Vom Kunden bestätigt" />
            )}
          </View>
          <StatusBadge tone={JOB_STATUS_TONE[job.status]} label={JOB_STATUS_LABELS[job.status]} />
        </View>

        <View style={styles.vehicleRow}>
          <ThemedText type="default" style={styles.vehicleText}>
            {job.vehicleMake} {job.vehicleModel}
          </ThemedText>
          <ThemedText type="monoBold" themeColor="textSecondary">
            {job.licensePlate}
          </ThemedText>
        </View>

        <View style={styles.bottomRow}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.serviceText}>
            {job.serviceLabel} · {job.customerName}
          </ThemedText>
          {missingParts && (
            <View style={styles.partsWarning}>
              <Feather name="alert-triangle" size={14} color={theme.destructive} />
            </View>
          )}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  aiBadge: {
    borderRadius: 4,
    paddingHorizontal: 5,
  },
  aiBadgeText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleText: {
    flex: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  serviceText: {
    flex: 1,
  },
  partsWarning: {
    paddingLeft: Spacing.one,
  },
});
