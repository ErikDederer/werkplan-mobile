import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MechanicAvatar } from '@/components/mechanic-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';

export default function SettingsScreen() {
  const theme = useTheme();
  const { role, signOut } = useRole();

  async function handleSignOut() {
    await signOut();
    router.replace('/');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.sectionLabel}>
          Angemeldet als
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.currentRole}>
          {role?.kind === 'mechanic' ? (
            <MechanicAvatar initials={role.initials} colorHex={role.colorHex} />
          ) : (
            <View style={[styles.meisterBadge, { backgroundColor: theme.primary }]}>
              <ThemedText type="smallBold" style={{ color: theme.primaryForeground }}>
                M
              </ThemedText>
            </View>
          )}
          <View style={styles.roleText}>
            <ThemedText type="subtitle">{role?.kind === 'mechanic' ? role.name : 'Meister'}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {role?.email}
            </ThemedText>
          </View>
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
          {role?.kind === 'mechanic'
            ? 'Sie sehen Ihre eigenen Aufträge und können Status, Teile und Notizen pflegen. Termine verschieben oder zuweisen kann nur der Meister.'
            : 'Sie sehen alle Aufträge Ihrer Werkstatt, können zuweisen, verschieben und Online-Anfragen bearbeiten.'}
        </ThemedText>

        <View style={styles.footer}>
          <Button title="Abmelden" variant="outline" onPress={handleSignOut} />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.four,
    marginBottom: Spacing.two,
  },
  currentRole: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.lg,
    padding: Spacing.three,
  },
  roleText: {
    flex: 1,
    gap: 2,
  },
  meisterBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    marginTop: Spacing.three,
  },
  footer: {
    marginTop: 'auto',
    marginBottom: Spacing.four,
  },
});
