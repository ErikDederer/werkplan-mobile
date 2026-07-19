import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MechanicAvatar } from '@/components/mechanic-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { fetchMechanics } from '@/data/mechanics';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';
import type { Mechanic } from '@/types';

function homeRouteFor(role: NonNullable<ReturnType<typeof useRole>['role']>) {
  return role.kind === 'meister' ? '/(meister)/heute' : '/(mechanic)/tag';
}

export default function RolePickerScreen() {
  const theme = useTheme();
  const { role, isLoading, setRole } = useRole();
  const [mechanics, setMechanics] = useState<Mechanic[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (role) {
      router.replace(homeRouteFor(role));
      SplashScreen.hideAsync();
      return;
    }
    fetchMechanics()
      .then(setMechanics)
      .catch(() => setLoadError(true))
      .finally(() => SplashScreen.hideAsync());
  }, [isLoading, role]);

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

  if (isLoading || role) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator color={theme.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.heading}>
          Wer sind Sie?
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subheading}>
          Wählen Sie Ihre Rolle aus. Sie können das jederzeit in den Einstellungen ändern.
        </ThemedText>

        {loadError ? (
          <ThemedText themeColor="destructive" style={styles.subheading}>
            {isSupabaseConfigured
              ? 'Verbindung zur Datenbank fehlgeschlagen. Bitte prüfen Sie die RLS-Policies (supabase/mobile-rls-policies.sql) und Ihre Internetverbindung.'
              : 'Keine Supabase-Konfiguration gefunden. Bitte EXPO_PUBLIC_SUPABASE_URL und EXPO_PUBLIC_SUPABASE_ANON_KEY setzen (siehe .env.example und README).'}
          </ThemedText>
        ) : (
          <FlatList
            data={mechanics ?? []}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
              <RoleCard
                title="Meister"
                subtitle="Kalender, Zuweisung, Anfragen"
                accessoryColor={theme.primary}
                onPress={chooseMeister}
              />
            }
            renderItem={({ item }) => (
              <RoleCard
                title={item.name}
                subtitle="Mechaniker"
                avatar={<MechanicAvatar initials={item.initials} colorHex={item.colorHex} size="lg" />}
                onPress={() => chooseMechanic(item)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

function RoleCard({
  title,
  subtitle,
  avatar,
  accessoryColor,
  onPress,
}: {
  title: string;
  subtitle: string;
  avatar?: React.ReactNode;
  accessoryColor?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <ThemedView
          type="backgroundElement"
          style={[styles.card, { opacity: pressed ? 0.7 : 1 }]}>
          {avatar ?? (
            <View style={[styles.meisterBadge, { backgroundColor: accessoryColor ?? theme.primary }]}>
              <ThemedText type="subtitle" style={{ color: theme.primaryForeground }}>
                M
              </ThemedText>
            </View>
          )}
          <View style={styles.cardText}>
            <ThemedText type="subtitle">{title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {subtitle}
            </ThemedText>
          </View>
        </ThemedView>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
  },
  heading: {
    marginBottom: Spacing.one,
  },
  subheading: {
    marginBottom: Spacing.four,
  },
  list: {
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.lg,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    minHeight: 72,
  },
  meisterBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
});
