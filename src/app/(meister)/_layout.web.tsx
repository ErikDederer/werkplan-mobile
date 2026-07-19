import { WebTabBar } from '@/components/web-tab-bar';
import { usePendingRequestsCount } from '@/hooks/use-pending-requests-count';

export default function MeisterTabLayout() {
  const pendingCount = usePendingRequestsCount();

  return (
    <WebTabBar
      tabs={[
        { name: 'heute', href: '/(meister)/heute', label: 'Heute', icon: 'home' },
        {
          name: 'anfragen',
          href: '/(meister)/anfragen',
          label: 'Anfragen',
          icon: 'inbox',
          badge: pendingCount,
        },
      ]}
    />
  );
}
