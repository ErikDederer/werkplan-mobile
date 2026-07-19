import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { CapacityBar } from '@/components/capacity-bar';
import { MechanicAvatar } from '@/components/mechanic-avatar';
import { ThemedText } from '@/components/themed-text';
import { Sheet } from '@/components/ui/sheet';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { mechanicLoadsForDate } from '@/domain/workload';
import { useTheme } from '@/hooks/use-theme';
import type { JobWithParts, Mechanic } from '@/types';

export function AssignSheet({
  visible,
  onClose,
  mechanics,
  jobsOnDate,
  date,
  currentMechanicId,
  onAssign,
}: {
  visible: boolean;
  onClose: () => void;
  mechanics: Mechanic[];
  jobsOnDate: JobWithParts[];
  date: string;
  currentMechanicId?: string | null;
  onAssign: (mechanicId: string) => void;
}) {
  const theme = useTheme();
  const loads = mechanicLoadsForDate(jobsOnDate, mechanics, date);

  return (
    <Sheet visible={visible} title="Mechaniker zuweisen" onClose={onClose}>
      <FlatList
        data={loads}
        keyExtractor={(l) => l.mechanic.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isCurrent = item.mechanic.id === currentMechanicId;
          return (
            <Pressable
              accessibilityRole="button"
              disabled={isCurrent}
              onPress={() => onAssign(item.mechanic.id)}
              style={({ pressed }) => [
                styles.row,
                { opacity: isCurrent ? 0.4 : pressed ? 0.7 : 1 },
              ]}>
              <MechanicAvatar initials={item.mechanic.initials} colorHex={item.mechanic.colorHex} />
              <View style={styles.rowText}>
                <ThemedText type="default">{item.mechanic.name}</ThemedText>
                <CapacityBar
                  label=""
                  bookedHours={item.bookedHours}
                  capacityHours={item.mechanic.dailyCapacityHours}
                />
              </View>
              {isCurrent && (
                <ThemedText type="small" themeColor="textSecondary">
                  aktuell
                </ThemedText>
              )}
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <ThemedText type="small" themeColor="textSecondary" style={{ color: theme.textSecondary }}>
            Keine Mechaniker verfügbar.
          </ThemedText>
        }
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTouchTarget + 8,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
});
