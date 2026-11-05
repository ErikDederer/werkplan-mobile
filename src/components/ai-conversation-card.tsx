import { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { LANGUAGE_LABELS, fetchConversationTranscript, fetchJobConversation } from '@/data/communication';
import { useTheme } from '@/hooks/use-theme';
import type { AiConversation } from '@/types';

/**
 * Job booked by the website's AI assistant: German summary and customer
 * language for everyone; the Meister can also open the original transcript.
 */
export function AiConversationCard({ jobId, notes, isMeister }: { jobId: string; notes: string | null; isMeister: boolean }) {
  const theme = useTheme();
  const [conversation, setConversation] = useState<AiConversation | null | undefined>(undefined);
  const [transcript, setTranscript] = useState<{ id: string; role: 'user' | 'assistant'; text: string }[] | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isMeister) return;
    fetchJobConversation(jobId)
      .then(setConversation)
      .catch(() => setConversation(null));
  }, [isMeister, jobId]);

  function toggle() {
    if (!conversation) return;
    setOpen(!open);
    if (!transcript) fetchConversationTranscript(conversation.id).then(setTranscript).catch(() => setTranscript([]));
  }

  // Mechanics don't see conversations (RLS); the booking note carries the gist.
  const summary = conversation?.summaryDe ?? (notes && /^\[KI-(Chat|Telefon)\] /.test(notes) ? notes.replace(/^\[KI-(Chat|Telefon)\] /, '') : null);

  return (
    <Card>
      <View style={styles.header}>
        <Feather name="message-circle" size={16} color={theme.textSecondary} />
        <ThemedText type="subtitle">
          {conversation?.channel === 'phone' ? 'Vom KI-Telefonassistenten gebucht' : 'Vom KI-Assistenten gebucht'}
        </ThemedText>
      </View>
      {conversation?.language && (
        <ThemedText type="small" themeColor="textSecondary">
          Sprache des Kunden: {LANGUAGE_LABELS[conversation.language] ?? conversation.language} · Nachrichten gehen in dieser Sprache raus.
        </ThemedText>
      )}
      {summary && (
        <ThemedView type="backgroundElement" style={styles.summary}>
          <ThemedText type="small">{summary}</ThemedText>
        </ThemedView>
      )}
      {conversation && (
        <Pressable accessibilityRole="button" onPress={toggle} style={styles.toggle}>
          <ThemedText type="link">{open ? 'Gespräch ausblenden' : 'Gespräch anzeigen'}</ThemedText>
        </Pressable>
      )}
      {open &&
        transcript?.map((m) => (
          <View key={m.id} style={[styles.bubble, m.role === 'user' ? styles.user : styles.assistant, { borderColor: theme.border }]}>
            <ThemedText type="small" themeColor="textSecondary">
              {m.role === 'user' ? 'Kunde' : 'Assistent'}
            </ThemedText>
            <ThemedText type="small">{m.text}</ThemedText>
          </View>
        ))}
      {conversation === null && isMeister && (
        <ThemedText type="small" themeColor="textSecondary">
          Gesprächsverlauf nicht mehr vorhanden (nach 90 Tagen bzw. beim Demo-Reset gelöscht).
        </ThemedText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  summary: { padding: Spacing.two, borderRadius: 10 },
  toggle: { paddingVertical: Spacing.one },
  bubble: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: Spacing.two, gap: 2 },
  user: { marginRight: Spacing.five },
  assistant: { marginLeft: Spacing.five },
});
