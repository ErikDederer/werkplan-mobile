import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive';

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  style,
  ...props
}: PressableProps & { title: string; variant?: ButtonVariant; loading?: boolean }) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const backgrounds: Record<ButtonVariant, string> = {
    primary: theme.primary,
    secondary: theme.backgroundElement,
    outline: 'transparent',
    destructive: theme.destructive,
  };
  const textColors: Record<ButtonVariant, string> = {
    primary: theme.primaryForeground,
    secondary: theme.text,
    outline: theme.text,
    destructive: '#ffffff',
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: backgrounds[variant],
          borderWidth: variant === 'outline' ? StyleSheet.hairlineWidth : 0,
          borderColor: theme.border,
          opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
        },
        typeof style === 'function' ? undefined : style,
      ]}
      {...props}>
      {loading ? (
        <ActivityIndicator color={textColors[variant]} />
      ) : (
        <ThemedText type="smallBold" style={{ color: textColors[variant] }}>
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MinTouchTarget,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.two,
  },
});
