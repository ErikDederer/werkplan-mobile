import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { Sheet } from '@/components/ui/sheet';
import { Radius, Spacing } from '@/constants/theme';
import { fetchJobsOnDate, hasSlotConflict } from '@/data/jobs';
import { addDaysISO, formatDayLabel, parseDateISO, todayISO } from '@/domain/calendar';
import { SLOTS } from '@/domain/slots';
import { useTheme } from '@/hooks/use-theme';
import type { Mechanic } from '@/types';

const UPCOMING_WEEKDAYS = (() => {
  const dates: string[] = [];
  let cursor = todayISO();
  while (dates.length < 10) {
    const weekday = parseDateISO(cursor).getDay();
    if (weekday !== 0 && weekday !== 6) dates.push(cursor);
    cursor = addDaysISO(cursor, 1);
  }
  return dates;
})();

export function RescheduleSheet({
  visible,
  onClose,
  mechanics,
  initialDate,
  initialSlot,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  mechanics: Mechanic[];
  initialDate: string;
  initialSlot: string;
  onConfirm: (date: string, slot: string) => void;
}) {
  const theme = useTheme();
  const [date, setDate] = useState(initialDate);
  const [slot, setSlot] = useState(initialSlot);
  const [busySlots, setBusySlots] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetchJobsOnDate(date)
      .then((jobsOnDate) => {
        const mechanicIds = mechanics.map((m) => m.id);
        const busy = new Set(
          SLOTS.filter((s) => hasSlotConflict(jobsOnDate, s, mechanicIds))
        );
        setBusySlots(busy);
      })
      .finally(() => setLoading(false));
  }, [visible, date, mechanics]);

  return (
    <Sheet visible={visible} title="Termin verschieben" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="small" themeColor="textSecondary">
          Datum
        </ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayRow}>
          {UPCOMING_WEEKDAYS.map((d) => {
            const selected = d === date;
            return (
              <Pressable
                key={d}
                accessibilityRole="button"
                onPress={() => setDate(d)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.primary : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <ThemedText
                  type="small"
                  style={{ color: selected ? theme.primaryForeground : theme.text }}>
                  {formatDayLabel(d)}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.slotHeaderRow}>
          <ThemedText type="small" themeColor="textSecondary">
            Uhrzeit
          </ThemedText>
          {loading && <ActivityIndicator size="small" color={theme.primary} />}
        </View>
        <View style={styles.slotGrid}>
          {SLOTS.map((s) => {
            const selected = s === slot;
            const conflict = busySlots.has(s) && s !== initialSlot;
            return (
              <Pressable
                key={s}
                accessibilityRole="button"
                onPress={() => setSlot(s)}
                style={[
                  styles.slotButton,
                  {
                    backgroundColor: selected ? theme.primary : theme.backgroundElement,
                    borderColor: conflict ? theme.destructive : theme.border,
                  },
                ]}>
                <ThemedText
                  type="small"
                  style={{ color: selected ? theme.primaryForeground : theme.text }}>
                  {s}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
        {busySlots.has(slot) && (
          <View style={styles.conflictHint}>
            <Feather name="alert-triangle" size={14} color={theme.destructive} />
            <ThemedText type="small" style={{ color: theme.destructive }}>
              Alle Mechaniker sind zu dieser Uhrzeit bereits verplant.
            </ThemedText>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => onConfirm(date, slot)}
          style={[styles.confirmButton, { backgroundColor: theme.primary }]}>
          <ThemedText type="smallBold" style={{ color: theme.primaryForeground }}>
            Termin übernehmen
          </ThemedText>
        </Pressable>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.two,
  },
  dayRow: {
    flexDirection: 'row',
    marginBottom: Spacing.two,
  },
  chip: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginRight: Spacing.two,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  slotButton: {
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    minWidth: 72,
    alignItems: 'center',
  },
  conflictHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  confirmButton: {
    marginTop: Spacing.three,
    borderRadius: Radius.md,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
});
