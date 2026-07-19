import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_COLORS, utilizationTone } from '@/domain/status-styles';

export function CapacityBar({
  label,
  bookedHours,
  capacityHours,
}: {
  label: string;
  bookedHours: number;
  capacityHours: number;
}) {
  const theme = useTheme();
  const ratio = capacityHours > 0 ? bookedHours / capacityHours : 0;
  const tone = utilizationTone(ratio);
  const pct = Math.min(100, Math.round(ratio * 100));

  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: STATUS_COLORS[tone] }]} />
      </View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.value}>
        {bookedHours.toFixed(1)}/{capacityHours}h
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  label: {
    width: 32,
  },
  track: {
    height: 8,
    flex: 1,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  value: {
    width: 64,
    textAlign: 'right',
  },
});
