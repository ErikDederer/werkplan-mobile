import { NativeTabs } from 'expo-router/unstable-native-tabs';

export default function MechanicTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="tag">
        <NativeTabs.Trigger.Label>Mein Tag</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'checklist', selected: 'checklist' }} md="checklist" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="woche">
        <NativeTabs.Trigger.Label>Woche</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
          md="calendar_month"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
