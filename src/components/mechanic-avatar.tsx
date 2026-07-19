import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

const SIZES = { sm: 32, md: 40, lg: 56 } as const;

export function MechanicAvatar({
  initials,
  colorHex,
  size = 'md',
}: {
  initials: string;
  colorHex: string;
  size?: keyof typeof SIZES;
}) {
  const px = SIZES[size];
  return (
    <View
      style={[
        styles.circle,
        { width: px, height: px, borderRadius: px / 2, backgroundColor: colorHex },
      ]}>
      <ThemedText
        type={size === 'lg' ? 'subtitle' : 'smallBold'}
        style={{ color: '#ffffff' }}>
        {initials}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
