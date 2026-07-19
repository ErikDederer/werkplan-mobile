import { ScreenHeader } from '@/components/screen-header';
import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';

export default function MeinTagScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScreenHeader title="Mein Tag" />
      <EmptyState icon="tool" title="Noch keine Aufträge" subtitle="Wird in Kürze angezeigt." />
    </ThemedView>
  );
}
