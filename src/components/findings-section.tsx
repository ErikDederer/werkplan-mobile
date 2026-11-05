import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FindingSheet } from '@/components/finding-sheet';
import { ThemedText } from '@/components/themed-text';
import { VoiceRecorder } from '@/components/voice-recorder';
import { useToast } from '@/components/toast-provider';
import { Radius, Spacing } from '@/constants/theme';
import {
  deleteFinding,
  fetchFindings,
  fetchVoiceNotes,
  FINDING_STATUS_LABELS,
  uploadVoiceNote,
  URGENCY_COLORS,
  URGENCY_LABELS,
  type Finding,
  type VoiceNote,
} from '@/data/inspection';
import { ApiError, isWerkplanApiConfigured } from '@/data/werkplan-api';
import { useTheme } from '@/hooks/use-theme';

const euro = (c: number) => `${Math.round(c / 100)} €`;

function priceText(f: Finding) {
  if (f.priceMinCents === null) return null;
  if (f.priceMaxCents === null || f.priceMaxCents === f.priceMinCents) return euro(f.priceMinCents);
  return `${euro(f.priceMinCents)}–${euro(f.priceMaxCents)}`;
}

/**
 * Digital inspection in the job: findings with photos and urgency, voice
 * notes as job notes. Everything goes through the WerkPlan mobile API; the
 * Meister reviews and sends the approval link in WerkPlan.
 */
export function FindingsSection({ jobId, isMeister, onNotesChanged }: { jobId: string; isMeister: boolean; onNotesChanged: () => void }) {
  const theme = useTheme();
  const { show } = useToast();
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [disabled, setDisabled] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [f, v] = await Promise.all([fetchFindings(jobId), fetchVoiceNotes(jobId)]);
      setFindings(f);
      setVoiceNotes(v);
      setDisabled(null);
    } catch (err) {
      if (err instanceof ApiError && (err.code === 'feature_disabled' || err.code === 'not_configured')) {
        setDisabled(err.code);
      } else {
        setDisabled('error');
      }
    }
  }, [jobId]);

  useEffect(() => {
    load();
  }, [load]);

  // Transcript and customer text arrive a few seconds after upload.
  const processing = findings?.some((f) => f.aiStatus === 'pending') || voiceNotes.some((v) => v.status === 'pending');
  useEffect(() => {
    if (!processing) return;
    const t = setTimeout(() => {
      load();
      onNotesChanged();
    }, 4000);
    return () => clearTimeout(t);
  }, [processing, load, onNotesChanged]);

  if (disabled === 'feature_disabled' || !isWerkplanApiConfigured) return null;

  async function remove(id: string) {
    try {
      await deleteFinding(id);
      load();
    } catch (err) {
      show(err instanceof Error ? err.message : 'Löschen fehlgeschlagen.', 'error');
    }
  }

  return (
    <Card>
      <View style={styles.header}>
        <ThemedText type="subtitle">Befunde</ThemedText>
        {findings && findings.length > 0 && (
          <ThemedText type="small" themeColor="textSecondary">{findings.length}</ThemedText>
        )}
      </View>

      {disabled === 'error' && (
        <ThemedText type="small" themeColor="textSecondary">Befunde konnten nicht geladen werden.</ThemedText>
      )}
      {findings?.length === 0 && (
        <ThemedText type="small" themeColor="textSecondary">
          Auffälligkeiten mit Foto und Dringlichkeit festhalten – der Kunde gibt die Arbeit per Link frei.
        </ThemedText>
      )}

      {findings?.map((f) => (
        <View key={f.id} style={[styles.finding, { borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <View style={[styles.dot, { backgroundColor: URGENCY_COLORS[f.urgency] }]} />
              <ThemedText type="smallBold">{URGENCY_LABELS[f.urgency]}</ThemedText>
            </View>
            <ThemedText type="small" themeColor="textSecondary">{FINDING_STATUS_LABELS[f.status]}</ThemedText>
          </View>
          {f.photos.some((p) => p.url) && (
            <ScrollView horizontal contentContainerStyle={styles.thumbs}>
              {f.photos.map((p, i) => p.url ? (
                <Image key={p.path} source={{ uri: p.url }} style={styles.thumb} contentFit="cover" accessibilityLabel={`Befundfoto ${i + 1}`} />
              ) : null)}
            </ScrollView>
          )}
          {f.titleDe ? <ThemedText type="default">{f.titleDe}</ThemedText> : null}
          {(f.note || f.transcript) && (
            <ThemedText type="small" themeColor="textSecondary">
              {[f.note, f.transcript].filter(Boolean).join(' · ')}
              {f.transcriptSimulated ? ' (Transkription simuliert)' : ''}
            </ThemedText>
          )}
          {f.aiStatus === 'pending' && (
            <ThemedText type="small" themeColor="textSecondary">Text für den Kunden wird erstellt…</ThemedText>
          )}
          {isMeister && f.customerTextDe && (
            <ThemedText type="small">Für den Kunden: {f.customerTextDe}</ThemedText>
          )}
          {(f.serviceName || priceText(f)) && (
            <ThemedText type="small" themeColor="textSecondary">
              {[f.serviceName, priceText(f)].filter(Boolean).join(' · ')}
            </ThemedText>
          )}
          {f.status === 'draft' && (
            <Pressable accessibilityRole="button" onPress={() => remove(f.id)} hitSlop={8} style={styles.deleteLink}>
              <Feather name="trash-2" size={14} color={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary">Löschen</ThemedText>
            </Pressable>
          )}
        </View>
      ))}

      {isMeister && findings?.some((f) => f.status === 'draft') && (
        <ThemedText type="small" themeColor="textSecondary">
          Prüfen und an den Kunden senden: in WerkPlan im Auftrag unter „Befunde & Freigaben“.
        </ThemedText>
      )}

      <Button title="Befund hinzufügen" variant="secondary" onPress={() => setSheetOpen(true)} />

      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <ThemedText type="smallBold">Sprachnotizen zum Auftrag</ThemedText>
      {voiceNotes.map((v) => (
        <View key={v.id} style={[styles.voice, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small" themeColor="textSecondary">
            {new Date(v.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
            {v.durationSeconds ? ` · ${v.durationSeconds} s` : ''}
            {v.transcriptSimulated ? ' · simuliert' : ''}
          </ThemedText>
          <ThemedText type="small">
            {v.status === 'pending' ? 'Wird transkribiert…' : v.summaryDe ?? v.transcript ?? 'Ohne Transkription gespeichert.'}
          </ThemedText>
        </View>
      ))}
      <VoiceRecorder
        disabled={uploading}
        label={uploading ? 'Wird hochgeladen…' : 'Sprachnotiz aufnehmen'}
        onRecorded={async (file, seconds) => {
          setUploading(true);
          try {
            await uploadVoiceNote(jobId, file, seconds);
            show('Sprachnotiz gespeichert – Zusammenfassung folgt in der Notiz.');
            load();
          } catch (err) {
            show(err instanceof Error ? err.message : 'Upload fehlgeschlagen.', 'error');
          } finally {
            setUploading(false);
          }
        }}
      />

      <FindingSheet jobId={jobId} visible={sheetOpen} onClose={() => setSheetOpen(false)} onCreated={load} />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  finding: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.md, padding: Spacing.two, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  thumbs: { gap: Spacing.two },
  thumb: { width: 96, height: 72, borderRadius: Radius.sm },
  deleteLink: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, alignSelf: 'flex-start' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: Spacing.one },
  voice: { borderRadius: Radius.sm, padding: Spacing.two, gap: Spacing.half },
});
