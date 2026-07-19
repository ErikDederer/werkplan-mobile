import { useCallback, useEffect, useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PartsChecklist } from '@/components/parts-checklist';
import { StatusStepper } from '@/components/status-stepper';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import { fetchJob, subscribeToJob, updateJobNotes, updateJobStatus } from '@/data/jobs';
import { updatePartStatus } from '@/data/job-parts';
import { formatFullDayLabel } from '@/domain/calendar';
import { useTheme } from '@/hooks/use-theme';
import type { JobStatus, JobWithParts, PartStatus } from '@/types';
import { Feather } from '@expo/vector-icons';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { show } = useToast();

  const [job, setJob] = useState<JobWithParts | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await fetchJob(id);
      setJob(result);
      setNotes(result?.notes ?? '');
    } catch {
      show('Auftrag konnte nicht geladen werden.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, show]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return subscribeToJob(id, load);
  }, [id, load]);

  async function handleStatusChange(status: JobStatus) {
    if (!job) return;
    const previous = job.status;
    setJob({ ...job, status });
    try {
      await updateJobStatus(job.id, status);
      show('Status aktualisiert.');
    } catch {
      setJob({ ...job, status: previous });
      show('Status konnte nicht geändert werden.', 'error');
    }
  }

  async function handlePartToggle(partId: string, next: PartStatus) {
    if (!job) return;
    const previousParts = job.parts;
    setJob({ ...job, parts: job.parts.map((p) => (p.id === partId ? { ...p, status: next } : p)) });
    try {
      await updatePartStatus(partId, next);
    } catch {
      setJob({ ...job, parts: previousParts });
      show('Teilestatus konnte nicht geändert werden.', 'error');
    }
  }

  async function handleSaveNotes() {
    if (!job) return;
    setSavingNotes(true);
    try {
      await updateJobNotes(job.id, notes.trim() || null);
      show('Notiz gespeichert.');
    } catch {
      show('Notiz konnte nicht gespeichert werden.', 'error');
    } finally {
      setSavingNotes(false);
    }
  }

  function handleCall() {
    if (!job) return;
    Linking.openURL(`tel:${job.customerPhone.replace(/\s/g, '')}`);
  }

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator color={theme.primary} />
      </ThemedView>
    );
  }

  if (!job) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText themeColor="textSecondary">Auftrag nicht gefunden.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: job.licensePlate }} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <View style={styles.rowBetween}>
            <ThemedText type="title">{job.customerName}</ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={handleCall}
            style={({ pressed }) => [styles.callRow, { opacity: pressed ? 0.6 : 1 }]}>
            <Feather name="phone" size={16} color={theme.primary} />
            <ThemedText type="link">{job.customerPhone}</ThemedText>
          </Pressable>
        </Card>

        <Card>
          <ThemedText type="subtitle">
            {job.vehicleMake} {job.vehicleModel}
          </ThemedText>
          <View style={styles.rowBetween}>
            <ThemedText type="small" themeColor="textSecondary">
              Kennzeichen
            </ThemedText>
            <ThemedText type="monoBold">{job.licensePlate}</ThemedText>
          </View>
          {job.mileageKm != null && (
            <View style={styles.rowBetween}>
              <ThemedText type="small" themeColor="textSecondary">
                Kilometerstand
              </ThemedText>
              <ThemedText type="small">{job.mileageKm.toLocaleString('de-DE')} km</ThemedText>
            </View>
          )}
          <View style={styles.rowBetween}>
            <ThemedText type="small" themeColor="textSecondary">
              Leistung
            </ThemedText>
            <ThemedText type="small">{job.serviceLabel}</ThemedText>
          </View>
          <View style={styles.rowBetween}>
            <ThemedText type="small" themeColor="textSecondary">
              Termin
            </ThemedText>
            <ThemedText type="small">
              {formatFullDayLabel(job.date)}, {job.slot}
            </ThemedText>
          </View>
        </Card>

        <Card>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Status
          </ThemedText>
          <StatusStepper status={job.status} onChange={handleStatusChange} />
        </Card>

        <Card>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Ersatzteile
          </ThemedText>
          <PartsChecklist parts={job.parts} onToggle={(part, next) => handlePartToggle(part.id, next)} />
        </Card>

        <Card>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Notiz
          </ThemedText>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Notiz hinzufügen…"
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.notesInput,
              { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement },
            ]}
          />
          <Button
            title="Notiz speichern"
            variant="secondary"
            loading={savingNotes}
            disabled={notes.trim() === (job.notes ?? '')}
            onPress={handleSaveNotes}
          />
        </Card>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.four,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  callRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  sectionTitle: {
    marginBottom: Spacing.one,
  },
  notesInput: {
    minHeight: 80,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: Spacing.two,
    textAlignVertical: 'top',
    fontSize: 16,
  },
});
