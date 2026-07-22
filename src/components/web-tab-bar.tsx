import { Feather } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type WebTab = {
  name: string;
  href: Href;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  badge?: number;
};

/** Web fallback for NativeTabs (which only renders on iOS/Android). */
export function WebTabBar({ tabs }: { tabs: WebTab[] }) {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      {/* Tabs.js's parser requires TabList to be a *direct* child of Tabs,
          and (with asChild) its target's children to *be* the TabTrigger
          array with nothing else in between — so positioning has to live
          on this one element, not a wrapper around or inside it. */}
      <TabList asChild>
        <ThemedView type="backgroundElement" style={styles.tabBar}>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon} badge={tab.badge}>
                {tab.label}
              </TabButton>
            </TabTrigger>
          ))}
        </ThemedView>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  children,
  isFocused,
  icon,
  badge,
  ...props
}: TabTriggerSlotProps & { icon: keyof typeof Feather.glyphMap; badge?: number }) {
  const theme = useTheme();
  return (
    <Pressable {...props} style={({ pressed }) => [pressed && styles.pressed]}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButtonView}>
        <Feather name={icon} size={18} color={isFocused ? theme.primary : theme.textSecondary} />
        <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
        {!!badge && badge > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.accent }]}>
            <ThemedText type="small" style={{ color: theme.accentForeground, lineHeight: 14 }}>
              {badge}
            </ThemedText>
          </View>
        )}
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Spacing.three,
    alignSelf: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
