import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';

type Digest = { week_start: string; recommendations: { title: string; detail: string; metric: string }[] };

/** Meister: this week's AI recommendations (weekly digest, read via RLS). */
export function DigestCard() {
  const theme = useTheme();
  const [digest, setDigest] = useState<Digest | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase
      .from('ai_digests')
      .select('week_start, recommendations')
      .eq('status', 'done')
      .order('week_start', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setDigest((data as Digest | null) ?? null));
  }, []);

  if (!digest || digest.recommendations.length === 0) return null;
  const shown = open ? digest.recommendations : digest.recommendations.slice(0, 2);
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Feather name="trending-up" size={16} color={theme.textSecondary} />
        <ThemedText type="smallBold">KI-Wochenbericht</ThemedText>
      </View>
      {shown.map((r, i) => (
        <View key={i} style={styles.item}>
          <ThemedText type="smallBold">{i + 1}. {r.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{r.detail}</ThemedText>
        </View>
      ))}
      {digest.recommendations.length > 2 && (
        <Pressable accessibilityRole="button" onPress={() => setOpen(!open)} hitSlop={8}>
          <ThemedText type="link">{open ? 'Weniger' : `Alle ${digest.recommendations.length} Empfehlungen`}</ThemedText>
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  item: { gap: Spacing.half },
});
