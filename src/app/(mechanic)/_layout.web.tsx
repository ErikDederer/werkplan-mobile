import { WebTabBar } from '@/components/web-tab-bar';

export default function MechanicTabLayout() {
  return (
    <WebTabBar
      tabs={[
        { name: 'tag', href: '/(mechanic)/tag', label: 'Mein Tag', icon: 'check-square' },
        { name: 'woche', href: '/(mechanic)/woche', label: 'Woche', icon: 'calendar' },
      ]}
    />
  );
}
