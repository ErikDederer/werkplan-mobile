import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MechanicAvatar } from '@/components/mechanic-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast-provider';
import { Radius, Spacing } from '@/constants/theme';
import { fetchMechanics } from '@/data/mechanics';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';
import type { Mechanic } from '@/types';

export default function SettingsScreen() {
  const { role, setRole } = useRole();
  const { show } = useToast();
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);

  useEffect(() => {
    fetchMechanics()
      .then(setMechanics)
      .catch(() => show('Mechaniker konnten nicht geladen werden.', 'error'));
  }, [show]);

  async function chooseMeister() {
    await setRole({ kind: 'meister' });
    router.replace('/(meister)/heute');
  }

  async function chooseMechanic(mechanic: Mechanic) {
    await setRole({
      kind: 'mechanic',
      mechanicId: mechanic.id,
      name: mechanic.name,
      initials: mechanic.initials,
      colorHex: mechanic.colorHex,
      dailyCapacityHours: mechanic.dailyCapacityHours,
    });
    router.replace('/(mechanic)/tag');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.sectionLabel}>
          Aktuelle Rolle
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.currentRole}>
          {role?.kind === 'mechanic' ? (
            <>
              <MechanicAvatar initials={role.initials} colorHex={role.colorHex} />
              <ThemedText type="subtitle">{role.name}</ThemedText>
            </>
          ) : (
            <ThemedText type="subtitle">Meister</ThemedText>
          )}
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary" style={styles.sectionLabel}>
          Rolle wechseln
        </ThemedText>
        <FlatList
          data={mechanics}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <RoleRow title="Meister" onPress={chooseMeister} disabled={role?.kind === 'meister'} />
          }
          renderItem={({ item }) => (
            <RoleRow
              title={item.name}
              avatar={<MechanicAvatar initials={item.initials} colorHex={item.colorHex} />}
              onPress={() => chooseMechanic(item)}
              disabled={role?.kind === 'mechanic' && role.mechanicId === item.id}
            />
          )}
        />

        <ThemedText type="small" themeColor="textSecondary" style={styles.footnote}>
          Demo-Projekt ohne echte Anmeldung — die Rolle wird nur lokal auf diesem Gerät
          gespeichert.
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

function RoleRow({
  title,
  avatar,
  onPress,
  disabled,
}: {
  title: string;
  avatar?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
      {avatar ?? (
        <View style={[styles.meisterBadge, { backgroundColor: theme.primary }]}>
          <ThemedText type="smallBold" style={{ color: theme.primaryForeground }}>
            M
          </ThemedText>
        </View>
      )}
      <ThemedText type="default" style={styles.rowTitle}>
        {title}
      </ThemedText>
      {disabled && (
        <ThemedText type="small" themeColor="textSecondary">
          aktiv
        </ThemedText>
      )}
    </Pressable>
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
  list: {
    gap: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    minHeight: 56,
  },
  rowTitle: {
    flex: 1,
  },
  meisterBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footnote: {
    marginTop: 'auto',
    marginBottom: Spacing.four,
    textAlign: 'center',
  },
});
