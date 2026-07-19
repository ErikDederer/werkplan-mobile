import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { STATUS_COLORS, type StatusTone } from '@/domain/status-styles';

const ICONS: Record<StatusTone, keyof typeof Feather.glyphMap> = {
  good: 'check-circle',
  warning: 'clock',
  serious: 'alert-triangle',
  critical: 'alert-triangle',
  neutral: 'circle',
};

export function StatusBadge({ tone, label }: { tone: StatusTone; label: string }) {
  const color = STATUS_COLORS[tone];
  return (
    <View style={[styles.badge, { borderColor: `${color}40`, backgroundColor: `${color}1a` }]}>
      <Feather name={ICONS[tone]} size={12} color={color} />
      <ThemedText type="small" style={{ color, lineHeight: 16 }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half + 2,
    alignSelf: 'flex-start',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
});
