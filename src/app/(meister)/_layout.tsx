import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { usePendingRequestsCount } from '@/hooks/use-pending-requests-count';

export default function MeisterTabLayout() {
  const pendingCount = usePendingRequestsCount();

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="heute">
        <NativeTabs.Trigger.Label>Heute</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="anfragen">
        <NativeTabs.Trigger.Label>Anfragen</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'tray', selected: 'tray.full.fill' }}
          md="inbox"
        />
        {pendingCount > 0 && (
          <NativeTabs.Trigger.Badge>{String(pendingCount)}</NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
