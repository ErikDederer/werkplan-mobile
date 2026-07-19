import { Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { PART_STATUS_TONE } from '@/domain/status-styles';
import { PART_STATUS_LABELS, PART_STATUS_ORDER, type JobPart, type PartStatus } from '@/types';

function nextStatus(status: PartStatus): PartStatus {
  const index = PART_STATUS_ORDER.indexOf(status);
  return PART_STATUS_ORDER[(index + 1) % PART_STATUS_ORDER.length];
}

export function PartsChecklist({
  parts,
  onToggle,
}: {
  parts: JobPart[];
  onToggle: (part: JobPart, next: PartStatus) => void;
}) {
  if (parts.length === 0) {
    return (
      <ThemedText type="small" themeColor="textSecondary">
        Keine Ersatzteile für diesen Auftrag.
      </ThemedText>
    );
  }

  return (
    <View style={styles.list}>
      {parts.map((part) => (
        <Pressable
          key={part.id}
          accessibilityRole="button"
          onPress={() => onToggle(part, nextStatus(part.status))}
          style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
          <ThemedText type="default" style={styles.name}>
            {part.name}
          </ThemedText>
          <StatusBadge tone={PART_STATUS_TONE[part.status]} label={PART_STATUS_LABELS[part.status]} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MinTouchTarget,
    gap: Spacing.two,
  },
  name: {
    flex: 1,
  },
});
