import { useCallback, useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { FlatList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/empty-state';
import { HandoffSection } from '@/components/handoff-section';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Radius, Spacing } from '@/constants/theme';
import {
  acceptBookingRequest,
  acceptBookingRequestViaWerkPlan,
  declineBookingRequest,
  fetchPendingBookingRequests,
  subscribeToBookingRequests,
} from '@/data/booking-requests';
import { fetchOpenHandoffs, resolveHandoff } from '@/data/communication';
import { friendlyError } from '@/data/errors';
import { fetchJobsOnDate, hasSlotConflict } from '@/data/jobs';
import { fetchMechanics } from '@/data/mechanics';
import { fetchServiceLabels } from '@/data/services';
import { formatFullDayLabel } from '@/domain/calendar';
import { useRequireRole } from '@/hooks/use-require-role';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';
import type { AiConversation, BookingRequest } from '@/types';

type RequestRow = BookingRequest & { hasConflict: boolean };

export default function AnfragenScreen() {
  const role = useRequireRole('meister');
  const theme = useTheme();
  const { show } = useToast();
  const { session } = useRole();

  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [handoffs, setHandoffs] = useState<AiConversation[]>([]);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [pending, mechanics, serviceLabels, openHandoffs] = await Promise.all([
        fetchPendingBookingRequests(),
        fetchMechanics(),
        fetchServiceLabels(),
        fetchOpenHandoffs().catch(() => []),
      ]);
      setLabels(serviceLabels);
      setHandoffs(openHandoffs);
      const mechanicIds = mechanics.map((m) => m.id);
      const uniqueDates = [...new Set(pending.map((r) => r.requestedDate))];
      const jobsByDate = new Map(
        await Promise.all(
          uniqueDates.map(async (date) => [date, await fetchJobsOnDate(date)] as const)
        )
      );
      const rows: RequestRow[] = pending.map((r) => ({
        ...r,
        hasConflict: hasSlotConflict(jobsByDate.get(r.requestedDate) ?? [], r.requestedSlot, mechanicIds),
      }));
      setRequests(rows);
    } catch {
      show('Anfragen konnten nicht geladen werden.', 'error');
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    load();
    return subscribeToBookingRequests(() => load());
  }, [load]);

  async function handleAccept(request: RequestRow) {
    if (!role) return;
    setPendingId(request.id);
    try {
      if (await acceptBookingRequestViaWerkPlan(request.id)) {
        show('Anfrage angenommen – Mechaniker und Arbeitsplatz automatisch eingeplant.');
      } else {
        await acceptBookingRequest(request, labels[request.serviceType] ?? request.serviceType, role.workshopId);
        show('Anfrage angenommen — bitte noch einen Mechaniker zuweisen.');
      }
      load();
    } catch (err) {
      show(friendlyError(err, 'Anfrage konnte nicht angenommen werden.'), 'error');
    } finally {
      setPendingId(null);
    }
  }

  async function handleResolve(id: string) {
    if (!session) return;
    setPendingId(id);
    try {
      await resolveHandoff(id, session.user.id);
      show('Als erledigt markiert.');
      load();
    } catch {
      show('Konnte nicht gespeichert werden.', 'error');
    } finally {
      setPendingId(null);
    }
  }

  async function handleDecline(request: RequestRow) {
    setPendingId(request.id);
    try {
      await declineBookingRequest(request.id);
      show('Anfrage abgelehnt.');
      load();
    } catch {
      show('Anfrage konnte nicht abgelehnt werden.', 'error');
    } finally {
      setPendingId(null);
    }
  }

  if (!role) return null;

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <ScreenHeader title="Anfragen" />
            <HandoffSection handoffs={handoffs} pendingId={pendingId} onResolve={handleResolve} />
          </>
        }
        ListEmptyComponent={
          !loading && handoffs.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="Keine neuen Anfragen"
              subtitle="Neue Online-Buchungen von der Terminseite erscheinen hier live."
            />
          ) : null
        }
        renderItem={({ item }) => (
          <ThemedView style={styles.cardWrap}>
            <Card>
              <View style={styles.topRow}>
                <View style={styles.topRowText}>
                  <ThemedText type="subtitle">{item.customerName}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {item.phone}
                  </ThemedText>
                </View>
                <View style={[styles.serviceTag, { backgroundColor: theme.backgroundElement }]}>
                  <ThemedText type="small">{labels[item.serviceType] ?? item.serviceType}</ThemedText>
                </View>
              </View>

              <DetailRow label="Fahrzeug" value={`${item.vehicleMake} ${item.vehicleModel}`} />
              <DetailRow label="Kennzeichen" value={item.licensePlate} mono />
              {item.mileageKm !== null && (
                <DetailRow label="Kilometerstand" value={`${item.mileageKm.toLocaleString('de-DE')} km`} />
              )}
              <DetailRow
                label="Wunschtermin"
                value={`${formatFullDayLabel(item.requestedDate)}, ${item.requestedSlot}`}
              />

              {item.note && (
                <ThemedView type="backgroundElement" style={styles.note}>
                  <ThemedText type="small" themeColor="textSecondary">
                    „{item.note}“
                  </ThemedText>
                </ThemedView>
              )}

              {item.hasConflict && (
                <View style={styles.conflictHint}>
                  <Feather name="alert-triangle" size={14} color={theme.destructive} />
                  <ThemedText type="small" style={{ color: theme.destructive, flex: 1 }}>
                    Alle Mechaniker sind zu dieser Uhrzeit bereits verplant.
                  </ThemedText>
                </View>
              )}

              <View style={styles.actions}>
                <Button
                  title="Annehmen"
                  loading={pendingId === item.id}
                  disabled={pendingId !== null}
                  onPress={() => handleAccept(item)}
                  style={styles.actionButton}
                />
                <Button
                  title="Ablehnen"
                  variant="outline"
                  loading={false}
                  disabled={pendingId !== null}
                  onPress={() => handleDecline(item)}
                  style={styles.actionButton}
                />
              </View>
            </Card>
          </ThemedView>
        )}
      />
    </ThemedView>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type={mono ? 'monoBold' : 'small'}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingBottom: Spacing.six,
  },
  cardWrap: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  topRowText: {
    flex: 1,
    gap: 2,
  },
  serviceTag: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  note: {
    borderRadius: Radius.sm,
    padding: Spacing.two,
  },
  conflictHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
  },
});
