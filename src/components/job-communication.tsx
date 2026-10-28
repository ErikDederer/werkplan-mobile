import { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { useToast } from '@/components/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import {
  CHANNEL_LABELS,
  MESSAGE_LABELS,
  MESSAGE_STATUS_LABELS,
  fetchJobMessages,
} from '@/data/communication';
import { friendlyError } from '@/data/errors';
import { checkInJob } from '@/data/jobs';
import { STATUS_COLORS, type StatusTone } from '@/domain/status-styles';
import { useTheme } from '@/hooks/use-theme';
import type { CustomerMessage, JobWithParts } from '@/types';

const TONE: Record<CustomerMessage['status'], StatusTone> = {
  queued: 'warning',
  sending: 'warning',
  sent: 'good',
  failed: 'critical',
  skipped: 'neutral',
  cancelled: 'neutral',
};

const time = (iso: string) =>
  new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/**
 * Check-in and customer communication for one job. Mechanics can check the
 * car in; the Meister also sees which messages the customer got.
 */
export function JobCommunication({
  job,
  isMeister,
  onChanged,
}: {
  job: JobWithParts;
  isMeister: boolean;
  onChanged: () => void;
}) {
  const theme = useTheme();
  const { show } = useToast();
  const [messages, setMessages] = useState<CustomerMessage[] | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const canCheckIn = !job.checkedInAt && (job.status === 'angenommen' || job.status === 'wartet_auf_teile');

  useEffect(() => {
    if (!isMeister) return;
    fetchJobMessages(job.id)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [isMeister, job.id, job.updatedAt]);

  async function handleCheckIn() {
    setCheckingIn(true);
    try {
      await checkInJob(job.id);
      show('Fahrzeug angenommen – der Kunde wird informiert.');
      onChanged();
    } catch (err) {
      show(friendlyError(err, 'Annahme konnte nicht gespeichert werden.'), 'error');
    } finally {
      setCheckingIn(false);
    }
  }

  return (
    <Card>
      <ThemedText type="subtitle" style={styles.title}>
        Kunde & Annahme
      </ThemedText>

      {job.customerConfirmedAt && (
        <View style={styles.row}>
          <Feather name="calendar" size={16} color={STATUS_COLORS.good} />
          <ThemedText type="small">Termin vom Kunden bestätigt · {time(job.customerConfirmedAt)}</ThemedText>
        </View>
      )}
      {job.checkedInAt ? (
        <View style={styles.row}>
          <Feather name="key" size={16} color={theme.textSecondary} />
          <ThemedText type="small">Fahrzeug angenommen · {time(job.checkedInAt)}</ThemedText>
        </View>
      ) : (
        canCheckIn && (
          <Button title="Fahrzeug angenommen" variant="outline" loading={checkingIn} onPress={handleCheckIn} />
        )
      )}
      {!job.customerConfirmedAt && !job.checkedInAt && !canCheckIn && (
        <ThemedText type="small" themeColor="textSecondary">
          Keine Rückmeldung des Kunden.
        </ThemedText>
      )}

      {isMeister && messages && messages.length > 0 && (
        <View style={styles.messages}>
          <ThemedText type="small" themeColor="textSecondary">
            Nachrichten an den Kunden
          </ThemedText>
          {messages.map((m) => (
            <View key={m.id} style={styles.messageRow}>
              <View style={styles.messageText}>
                <ThemedText type="small">{MESSAGE_LABELS[m.event] ?? m.event}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {time(m.at)}
                  {m.channel ? ` · ${CHANNEL_LABELS[m.channel]}` : ''}
                </ThemedText>
              </View>
              <StatusBadge tone={TONE[m.status]} label={MESSAGE_STATUS_LABELS[m.status]} />
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  messages: { gap: Spacing.two, marginTop: Spacing.two },
  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  messageText: { flex: 1 },
});
