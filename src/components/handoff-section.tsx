import { Feather } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { LANGUAGE_LABELS } from '@/data/communication';
import { useTheme } from '@/hooks/use-theme';
import type { AiConversation } from '@/types';

/** Callback requests the website's AI chat handed over to the team. */
export function HandoffSection({
  handoffs,
  pendingId,
  onResolve,
}: {
  handoffs: AiConversation[];
  pendingId: string | null;
  onResolve: (id: string) => void;
}) {
  const theme = useTheme();
  if (handoffs.length === 0) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.heading}>
        Rückrufwünsche aus KI-Chat und KI-Telefon
      </ThemedText>
      {handoffs.map((h) => (
        <Card key={h.id}>
          <View style={styles.top}>
            <View style={styles.flex}>
              <ThemedText type="subtitle">{h.customerName ?? 'Name nicht angegeben'}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {new Date(h.lastMessageAt).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                {h.language ? ` · ${LANGUAGE_LABELS[h.language] ?? h.language}` : ''}
                {h.channel === 'phone' ? ' · Anruf' : ' · Chat'}
              </ThemedText>
            </View>
            <StatusBadge tone={h.handoffUrgency === 'urgent' ? 'critical' : 'neutral'} label={h.handoffUrgency === 'urgent' ? 'Dringend' : 'Rückruf'} />
          </View>
          {h.handoffReasonDe && (
            <ThemedView type="backgroundElement" style={styles.reason}>
              <ThemedText type="small">{h.handoffReasonDe}</ThemedText>
            </ThemedView>
          )}
          {h.customerPhone && (
            <Pressable
              accessibilityRole="button"
              onPress={() => Linking.openURL(`tel:${h.customerPhone!.replace(/\s/g, '')}`)}
              style={styles.contact}>
              <Feather name="phone" size={16} color={theme.primary} />
              <ThemedText type="link">{h.customerPhone}</ThemedText>
            </Pressable>
          )}
          {h.customerEmail && (
            <Pressable accessibilityRole="button" onPress={() => Linking.openURL(`mailto:${h.customerEmail}`)} style={styles.contact}>
              <Feather name="mail" size={16} color={theme.primary} />
              <ThemedText type="link">{h.customerEmail}</ThemedText>
            </Pressable>
          )}
          <Button
            title="Erledigt"
            variant="secondary"
            loading={pendingId === h.id}
            disabled={pendingId !== null}
            onPress={() => onResolve(h.id)}
          />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.three, gap: Spacing.three },
  heading: { textTransform: 'uppercase', letterSpacing: 0.5 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Spacing.two },
  flex: { flex: 1, gap: 2 },
  reason: { padding: Spacing.two, borderRadius: 10 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
