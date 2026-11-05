import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

type EstimateRow = {
  id: string;
  number: string;
  status: 'draft' | 'final';
  items: { quantity: number; unitPriceCents: number }[];
  created_by_ai: boolean;
};

const euro = (cents: number) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(cents / 100);

/** Meister: Kostenvoranschläge for this job (read via RLS; created and edited in WerkPlan). */
export function JobEstimates({ jobId }: { jobId: string }) {
  const [rows, setRows] = useState<EstimateRow[]>([]);

  useEffect(() => {
    supabase
      .from('cost_estimates')
      .select('id, number, status, items, created_by_ai')
      .eq('job_id', jobId)
      .order('created_at', { ascending: false })
      .then(({ data }) => setRows((data ?? []) as EstimateRow[]));
  }, [jobId]);

  if (rows.length === 0) return null;
  return (
    <Card>
      <ThemedText type="subtitle">Kostenvoranschläge</ThemedText>
      {rows.map((e) => (
        <View key={e.id} style={styles.row}>
          <ThemedText type="small">
            {e.number} · {e.status === 'final' ? 'fertig' : 'Entwurf'}
            {e.created_by_ai ? ' · KI-Entwurf' : ''}
          </ThemedText>
          <ThemedText type="smallBold">
            {euro(e.items.reduce((s, i) => s + Math.round(i.quantity * i.unitPriceCents), 0))}
          </ThemedText>
        </View>
      ))}
      <ThemedText type="small" themeColor="textSecondary">Bearbeiten und PDF in WerkPlan.</ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
});
