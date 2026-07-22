import { Feather } from '@expo/vector-icons';
import { Badge, Icon, Label, NativeTabs, VectorIcon } from 'expo-router/unstable-native-tabs';

import { usePendingRequestsCount } from '@/hooks/use-pending-requests-count';

export default function MeisterTabLayout() {
  const pendingCount = usePendingRequestsCount();

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="heute">
        <Label>Heute</Label>
        <Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          androidSrc={<VectorIcon family={Feather} name="home" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="anfragen">
        <Label>Anfragen</Label>
        <Icon
          sf={{ default: 'tray', selected: 'tray.full.fill' }}
          androidSrc={<VectorIcon family={Feather} name="inbox" />}
        />
        {pendingCount > 0 && <Badge>{String(pendingCount)}</Badge>}
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
