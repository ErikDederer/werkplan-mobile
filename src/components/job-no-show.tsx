import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { useToast } from '@/components/toast-provider';
import { Spacing } from '@/constants/theme';
import { fetchCustomerNoShows, fetchJobDeposit, markNoShow, type DepositInfo } from '@/data/deposits';
import { friendlyError } from '@/data/errors';
import { useTheme } from '@/hooks/use-theme';
import type { JobWithParts } from '@/types';

const DEPOSIT_LABELS = {
  pending: 'offen',
  paid: 'bezahlt',
  refund_pending: 'wird erstattet',
  refunded: 'erstattet',
  forfeited: 'einbehalten',
  cancelled: 'entfallen',
} as const;

const euro = (c: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(c / 100);

/** Deposit, the customer's no-show history and (Meister) "Nicht erschienen". */
export function JobNoShow({ job, isMeister, onChanged }: { job: JobWithParts; isMeister: boolean; onChanged: () => void }) {
  const theme = useTheme();
  const { show } = useToast();
  const [deposit, setDeposit] = useState<DepositInfo>(null);
  const [noShows, setNoShows] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchJobDeposit(job.id).then(setDeposit).catch(() => {});
    if (job.customerId) fetchCustomerNoShows(job.customerId).then(setNoShows).catch(() => {});
  }, [job.id, job.customerId, job.status, job.noShowAt]);

  const canMark =
    isMeister && !job.noShowAt && !job.checkedInAt && new Date(job.startsAt) < new Date() &&
    (job.status === 'angenommen' || job.status === 'wartet_auf_teile');

  if (!deposit && noShows === 0 && !canMark && !job.noShowAt) return null;

  async function toggle(undo: boolean) {
    setBusy(true);
    try {
      await markNoShow(job.id, undo);
      show(undo ? 'Markierung zurückgenommen.' : 'Als nicht erschienen markiert.');
      onChanged();
    } catch (err) {
      show(friendlyError(err, 'Konnte nicht gespeichert werden.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      {deposit && (
        <View style={styles.row}>
          <Feather name="credit-card" size={16} color={theme.textSecondary} />
          <ThemedText type="small">
            Anzahlung {euro(deposit.amountCents)} · {DEPOSIT_LABELS[deposit.status]}
          </ThemedText>
        </View>
      )}
      {noShows > 0 && (
        <View style={styles.row}>
          <Feather name="user-x" size={16} color={theme.destructive} />
          <ThemedText type="small" style={{ color: theme.destructive }}>Kunde ist {noShows}× nicht erschienen</ThemedText>
        </View>
      )}
      {job.noShowAt ? (
        isMeister ? <Button title="Nicht erschienen – zurücknehmen" variant="outline" loading={busy} onPress={() => toggle(true)} /> : (
          <ThemedText type="smallBold">Nicht erschienen</ThemedText>
        )
      ) : canMark ? (
        <Button title="Nicht erschienen" variant="outline" loading={busy} onPress={() => toggle(false)} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two } });
