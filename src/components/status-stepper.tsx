import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { STATUS_COLORS, JOB_STATUS_TONE } from '@/domain/status-styles';
import { useTheme } from '@/hooks/use-theme';
import { JOB_STATUS_LABELS, JOB_STATUS_ORDER, type JobStatus } from '@/types';

export function StatusStepper({
  status,
  onChange,
  disabled,
}: {
  status: JobStatus;
  onChange: (status: JobStatus) => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const currentIndex = JOB_STATUS_ORDER.indexOf(status);

  return (
    <View style={styles.container}>
      {JOB_STATUS_ORDER.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const color = STATUS_COLORS[JOB_STATUS_TONE[step]];
        return (
          <Pressable
            key={step}
            accessibilityRole="button"
            accessibilityState={{ selected: isCurrent }}
            disabled={disabled}
            onPress={() => onChange(step)}
            style={({ pressed }) => [styles.step, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: isCurrent ? theme.primary : isDone ? color : theme.backgroundElement,
                  borderColor: isCurrent ? theme.primary : theme.border,
                },
              ]}>
              {isDone && !isCurrent && <Feather name="check" size={14} color="#ffffff" />}
            </View>
            <ThemedText
              type="small"
              themeColor={isCurrent ? 'text' : 'textSecondary'}
              style={isCurrent ? styles.currentLabel : undefined}>
              {JOB_STATUS_LABELS[step]}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTouchTarget,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentLabel: {
    fontWeight: '700',
  },
});
