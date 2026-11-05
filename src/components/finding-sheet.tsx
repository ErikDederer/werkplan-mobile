import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';

import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { ThemedText } from '@/components/themed-text';
import { VoiceRecorder } from '@/components/voice-recorder';
import { useToast } from '@/components/toast-provider';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { createFinding, URGENCY_COLORS, URGENCY_LABELS, type Urgency } from '@/data/inspection';
import type { LocalFile } from '@/data/werkplan-api';
import { useTheme } from '@/hooks/use-theme';

const MAX_PHOTOS = 6;

function toFile(asset: ImagePicker.ImagePickerAsset, index: number): LocalFile {
  const type = asset.mimeType && asset.mimeType.startsWith('image/') ? asset.mimeType : 'image/jpeg';
  return { uri: asset.uri, type, name: asset.fileName ?? `foto-${index + 1}.${type === 'image/png' ? 'png' : 'jpg'}` };
}

/** New finding: urgency, photos (camera or gallery), typed note and/or voice note. */
export function FindingSheet({
  jobId,
  visible,
  onClose,
  onCreated,
}: {
  jobId: string;
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const theme = useTheme();
  const { show } = useToast();
  const [urgency, setUrgency] = useState<Urgency>('yellow');
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<LocalFile[]>([]);
  const [audio, setAudio] = useState<{ file: LocalFile; seconds: number } | null>(null);
  const [saving, setSaving] = useState(false);

  function reset() {
    setUrgency('yellow');
    setNote('');
    setPhotos([]);
    setAudio(null);
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return show('Bitte den Kamerazugriff erlauben.', 'error');
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled) setPhotos((p) => [...p, ...result.assets.map(toFile)].slice(0, MAX_PHOTOS));
  }

  async function pickPhotos() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 0.6,
    });
    if (!result.canceled) setPhotos((p) => [...p, ...result.assets.map(toFile)].slice(0, MAX_PHOTOS));
  }

  async function save() {
    if (!note.trim() && !audio && photos.length === 0) {
      return show('Bitte Foto, Notiz oder Sprachnotiz hinzufügen.', 'error');
    }
    setSaving(true);
    try {
      await createFinding(jobId, { urgency, note, photos, audio: audio?.file ?? null });
      show('Befund gespeichert – der Meister prüft ihn.');
      reset();
      onCreated();
      onClose();
    } catch (err) {
      show(err instanceof Error ? err.message : 'Befund konnte nicht gespeichert werden.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet visible={visible} title="Befund hinzufügen" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="smallBold">Dringlichkeit</ThemedText>
        <View style={styles.segment} accessibilityRole="radiogroup">
          {(['red', 'yellow', 'green'] as Urgency[]).map((u) => {
            const active = urgency === u;
            return (
              <Pressable
                key={u}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setUrgency(u)}
                style={[
                  styles.segmentItem,
                  { borderColor: active ? URGENCY_COLORS[u] : theme.border, backgroundColor: active ? `${URGENCY_COLORS[u]}1f` : 'transparent' },
                ]}>
                <View style={[styles.dot, { backgroundColor: URGENCY_COLORS[u] }]} />
                <ThemedText type="small">{URGENCY_LABELS[u]}</ThemedText>
              </Pressable>
            );
          })}
        </View>

        <ThemedText type="smallBold">Fotos ({photos.length}/{MAX_PHOTOS})</ThemedText>
        <View style={styles.row}>
          <Button title="Foto aufnehmen" variant="outline" onPress={takePhoto} disabled={photos.length >= MAX_PHOTOS} style={styles.flex} />
          <Button title="Aus Galerie" variant="outline" onPress={pickPhotos} disabled={photos.length >= MAX_PHOTOS} style={styles.flex} />
        </View>
        {photos.length > 0 && (
          <ScrollView horizontal contentContainerStyle={styles.thumbs}>
            {photos.map((p, i) => (
              <View key={p.uri}>
                <Image source={{ uri: p.uri }} style={styles.thumb} accessibilityLabel={`Foto ${i + 1}`} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Foto ${i + 1} entfernen`}
                  onPress={() => setPhotos(photos.filter((x) => x.uri !== p.uri))}
                  style={[styles.remove, { backgroundColor: theme.background }]}>
                  <Feather name="x" size={14} color={theme.text} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}

        <ThemedText type="smallBold">Notiz (technisch, kurz)</ThemedText>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="z. B. Beläge vorne 2 mm, Scheiben riefig"
          placeholderTextColor={theme.textSecondary}
          multiline
          maxLength={2000}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.card }]}
        />

        {audio ? (
          <View style={[styles.audioRow, { borderColor: theme.border }]}>
            <Feather name="mic" size={16} color={theme.text} />
            <ThemedText type="small" style={styles.flex}>Sprachnotiz · {Math.round(audio.seconds)} s</ThemedText>
            <Pressable accessibilityRole="button" onPress={() => setAudio(null)} hitSlop={8}>
              <ThemedText type="link">Entfernen</ThemedText>
            </Pressable>
          </View>
        ) : (
          <VoiceRecorder onRecorded={(file, seconds) => setAudio({ file, seconds })} label="Befund einsprechen" />
        )}
        <ThemedText type="small" themeColor="textSecondary">
          WerkPlan schreibt daraus einen verständlichen Text für den Kunden in seiner Sprache und schlägt die passende Leistung mit Preis vor. Der Meister prüft vor dem Versand.
        </ThemedText>

        <Button title="Befund speichern" onPress={save} loading={saving} />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.four, gap: Spacing.two },
  segment: { flexDirection: 'row', gap: Spacing.two },
  segmentItem: {
    flex: 1,
    minHeight: MinTouchTarget,
    borderWidth: 1,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  row: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
  thumbs: { gap: Spacing.two },
  thumb: { width: 88, height: 88, borderRadius: Radius.md },
  remove: { position: 'absolute', top: 4, right: 4, borderRadius: 10, padding: 2 },
  input: {
    minHeight: 80,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.two,
    textAlignVertical: 'top',
  },
  audioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.two,
  },
});
