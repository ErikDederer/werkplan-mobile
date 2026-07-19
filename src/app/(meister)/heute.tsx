import { ScreenHeader } from '@/components/screen-header';
import { ThemedView } from '@/components/themed-view';
import { EmptyState } from '@/components/empty-state';

export default function HeuteScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScreenHeader title="Heute" />
      <EmptyState icon="home" title="Noch keine Übersicht" subtitle="Wird in Kürze angezeigt." />
    </ThemedView>
  );
}
