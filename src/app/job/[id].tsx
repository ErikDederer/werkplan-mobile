import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';

export default function JobDetailScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <EmptyState icon="clipboard" title="Auftragsdetail" subtitle="Wird in Kürze angezeigt." />
    </ThemedView>
  );
}
