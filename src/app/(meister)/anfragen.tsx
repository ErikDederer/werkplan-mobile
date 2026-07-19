import { ScreenHeader } from '@/components/screen-header';
import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';

export default function AnfragenScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScreenHeader title="Anfragen" />
      <EmptyState icon="inbox" title="Keine neuen Anfragen" subtitle="Wird in Kürze angezeigt." />
    </ThemedView>
  );
}
