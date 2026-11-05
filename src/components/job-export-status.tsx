import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';

const CONNECTOR: Record<string, string> = { email: 'E-Mail-Export', pv_manager: 'PV:Manager', wessels_mueller: 'Wessels+Müller' };
const STATUS: Record<string, string> = { sent: 'übertragen', skipped: 'übersprungen', failed: 'Fehler', not_supported: 'noch nicht angebunden' };

/** Meister: last transfer of this booking to the workshop's calendar/DMS (phase 9). */
export function JobExportStatus({ jobId }: { jobId: string }) {
  const theme = useTheme();
  const [rows, setRows] = useState<{ connector: string; status: string; change: string }[]>([]);

  useEffect(() => {
    supabase
      .from('connector_deliveries')
      .select('connector, status, change, created_at')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data }) => setRows(data ?? []));
  }, [jobId]);

  if (rows.length === 0) return null;
  const latest = rows.filter((r, i) => rows.findIndex((x) => x.connector === r.connector) === i);
  return (
    <View style={styles.wrap}>
      {latest.map((r) => (
        <View key={r.connector} style={styles.row}>
          <Feather name="calendar" size={14} color={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary">
            {CONNECTOR[r.connector] ?? r.connector}: {STATUS[r.status] ?? r.status}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
