import { Feather } from '@expo/vector-icons';
import { Icon, Label, NativeTabs, VectorIcon } from 'expo-router/unstable-native-tabs';

export default function MechanicTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="tag">
        <Label>Mein Tag</Label>
        <Icon
          sf={{ default: 'checklist', selected: 'checklist' }}
          androidSrc={<VectorIcon family={Feather} name="check-square" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="woche">
        <Label>Woche</Label>
        <Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
          androidSrc={<VectorIcon family={Feather} name="calendar" />}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
