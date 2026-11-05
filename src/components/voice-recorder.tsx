import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { LocalFile } from '@/data/werkplan-api';

const MAX_SECONDS = 120;

/** Tap to record, tap to stop. Hands the m4a file to the parent (expo-audio, works in Expo Go). */
export function VoiceRecorder({
  onRecorded,
  disabled,
  label = 'Sprachnotiz aufnehmen',
}: {
  onRecorded: (file: LocalFile, seconds: number) => void;
  disabled?: boolean;
  label?: string;
}) {
  const theme = useTheme();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const [error, setError] = useState<string | null>(null);
  const seconds = Math.floor((state.durationMillis ?? 0) / 1000);

  async function start() {
    setError(null);
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError('Bitte den Mikrofonzugriff in den Einstellungen erlauben.');
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  }

  async function stop() {
    const duration = (state.durationMillis ?? 0) / 1000;
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    if (recorder.uri) {
      onRecorded({ uri: recorder.uri, name: 'sprachnotiz.m4a', type: 'audio/mp4' }, duration);
    }
  }

  // Hard stop so a forgotten recording doesn't run forever.
  useEffect(() => {
    if (state.isRecording && seconds >= MAX_SECONDS) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isRecording, seconds]);

  const recording = state.isRecording;
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={recording ? 'Aufnahme beenden' : label}
        disabled={disabled}
        onPress={recording ? stop : start}
        style={({ pressed }) => [
          styles.button,
          {
            borderColor: recording ? theme.destructive : theme.border,
            backgroundColor: recording ? `${theme.destructive}18` : 'transparent',
            opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
          },
        ]}>
        <Feather name={recording ? 'square' : 'mic'} size={18} color={recording ? theme.destructive : theme.text} />
        <ThemedText type="smallBold" style={recording ? { color: theme.destructive } : undefined}>
          {recording ? `Aufnahme läuft · ${seconds} s – tippen zum Beenden` : label}
        </ThemedText>
      </Pressable>
      {error && (
        <ThemedText type="small" style={{ color: theme.destructive }}>
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.one },
  button: {
    minHeight: MinTouchTarget,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
});
