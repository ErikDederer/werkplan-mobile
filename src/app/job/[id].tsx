import { useCallback, useEffect, useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AiConversationCard } from '@/components/ai-conversation-card';
import { AssignSheet } from '@/components/assign-sheet';
import { FindingsSection } from '@/components/findings-section';
import { JobEstimates } from '@/components/job-estimates';
import { JobNoShow } from '@/components/job-no-show';
import { JobExportStatus } from '@/components/job-export-status';
import { JobCommunication } from '@/components/job-communication';
import { MechanicAvatar } from '@/components/mechanic-avatar';
import { RescheduleSheet } from '@/components/reschedule-sheet';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PartsChecklist } from '@/components/parts-checklist';
import { StatusStepper } from '@/components/status-stepper';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import {
  assignMechanic,
  fetchJob,
  fetchJobsOnDate,
  rescheduleJob,
  subscribeToJob,
  updateJobNotes,
  updateJobStatus,
} from '@/data/jobs';
import { updatePartStatus } from '@/data/job-parts';
import { fetchMechanics } from '@/data/mechanics';
import { formatFullDayLabel } from '@/domain/calendar';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';
import { friendlyError } from '@/data/errors';
import type { JobStatus, JobWithParts, Mechanic, PartStatus } from '@/types';
import { Feather } from '@expo/vector-icons';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { show } = useToast();
  const { role } = useRole();
  const isMeister = role?.kind === 'meister';

  const [job, setJob] = useState<JobWithParts | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [jobsOnJobDate, setJobsOnJobDate] = useState<JobWithParts[]>([]);
  const [assignSheetOpen, setAssignSheetOpen] = useState(false);
  const [rescheduleSheetOpen, setRescheduleSheetOpen] = useState(false);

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
    load();
    return subscribeToJob(id, load);
  }, [id, load]);

  useEffect(() => {
    if (!isMeister) return;
    fetchMechanics()
      .then(setMechanics)
      .catch(() => show('Mechaniker konnten nicht geladen werden.', 'error'));
  }, [isMeister, show]);

  useEffect(() => {
    if (!isMeister || !assignSheetOpen || !job) return;
    fetchJobsOnDate(job.date)
      .then(setJobsOnJobDate)
      .catch(() => show('Auslastung konnte nicht geladen werden.', 'error'));
  }, [isMeister, assignSheetOpen, job, show]);

  async function handleReassign(mechanicId: string) {
    if (!job) return;
    try {
      await assignMechanic(job.id, mechanicId);
      show('Mechaniker zugewiesen.');
      setAssignSheetOpen(false);
      load();
    } catch (err) {
      show(friendlyError(err, 'Zuweisung fehlgeschlagen.'), 'error');
    }
  }

  async function handleReschedule(date: string, slot: string) {
    if (!job) return;
    try {
      await rescheduleJob(job.id, date, slot);
      show('Termin verschoben.');
      setRescheduleSheetOpen(false);
      load();
    } catch (err) {
      show(friendlyError(err, 'Termin konnte nicht verschoben werden.'), 'error');
    }
  }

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
          {isMeister && <JobExportStatus jobId={job.id} />}
          {isMeister && (
            <Button
              title="Termin verschieben"
              variant="outline"
              onPress={() => setRescheduleSheetOpen(true)}
            />
          )}
        </Card>

        <JobCommunication job={job} isMeister={isMeister} onChanged={load} />

        <JobNoShow job={job} isMeister={isMeister} onChanged={load} />

        {job.createdByAi && <AiConversationCard jobId={job.id} notes={job.notes} isMeister={isMeister} />}

        {job.status !== 'storniert' && <FindingsSection jobId={job.id} isMeister={isMeister} onNotesChanged={load} />}

        {isMeister && <JobEstimates jobId={job.id} />}

        {isMeister && (
          <Card>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Zuweisung
            </ThemedText>
            <View style={styles.rowBetween}>
              {job.mechanicId ? (
                (() => {
                  const mechanic = mechanics.find((m) => m.id === job.mechanicId);
                  return mechanic ? (
                    <View style={styles.mechanicRow}>
                      <MechanicAvatar initials={mechanic.initials} colorHex={mechanic.colorHex} size="sm" />
                      <ThemedText type="default">{mechanic.name}</ThemedText>
                    </View>
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary">
                      Wird geladen…
                    </ThemedText>
                  );
                })()
              ) : (
                <ThemedText type="small" themeColor="textSecondary">
                  Nicht zugewiesen
                </ThemedText>
              )}
              <Button title="Neu zuweisen" variant="secondary" onPress={() => setAssignSheetOpen(true)} />
            </View>
          </Card>
        )}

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

      {isMeister && (
        <>
          <AssignSheet
            visible={assignSheetOpen}
            onClose={() => setAssignSheetOpen(false)}
            mechanics={mechanics}
            jobsOnDate={jobsOnJobDate}
            date={job.date}
            currentMechanicId={job.mechanicId}
            onAssign={handleReassign}
          />
          <RescheduleSheet
            visible={rescheduleSheetOpen}
            onClose={() => setRescheduleSheetOpen(false)}
            mechanics={mechanics}
            initialDate={job.date}
            initialSlot={job.slot}
            onConfirm={handleReschedule}
          />
        </>
      )}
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
  mechanicRow: {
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
