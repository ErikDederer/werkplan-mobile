import { ScreenHeader } from '@/components/screen-header';
import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';

export default function WocheScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScreenHeader title="Woche" />
      <EmptyState icon="calendar" title="Noch keine Wochenübersicht" subtitle="Wird in Kürze angezeigt." />
    </ThemedView>
  );
}
