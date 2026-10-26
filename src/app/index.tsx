import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';
import { useRole } from '@/state/role-context';
import type { AppRole } from '@/types';

function homeRouteFor(role: AppRole) {
  return role.kind === 'meister' ? '/(meister)/heute' : '/(mechanic)/tag';
}

export default function LoginScreen() {
  const theme = useTheme();
  const { role, isLoading, membershipError, signIn, signOut } = useRole();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    SplashScreen.hideAsync();
    if (role) router.replace(homeRouteFor(role));
  }, [isLoading, role]);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    const message = await signIn(email, password);
    setSubmitting(false);
    if (message) setError(message);
  }

  if (isLoading || role) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator color={theme.primary} />
      </ThemedView>
    );
  }

  const inputStyle = [
    styles.input,
    { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement },
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <ThemedText type="title" style={styles.heading}>
              WerkPlan
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.subheading}>
              Melden Sie sich mit Ihrem Werkstatt-Zugang an. Mechaniker sehen ihre Aufträge,
              Meister zusätzlich Auslastung und Anfragen.
            </ThemedText>

            {!isSupabaseConfigured && (
              <ThemedText themeColor="destructive" style={styles.subheading}>
                Keine Supabase-Konfiguration gefunden. Bitte EXPO_PUBLIC_SUPABASE_URL und
                EXPO_PUBLIC_SUPABASE_ANON_KEY setzen (siehe .env.example und README).
              </ThemedText>
            )}

            {membershipError && (
              <View style={styles.notice}>
                <ThemedText themeColor="destructive">{membershipError}</ThemedText>
                <Button title="Abmelden" variant="outline" onPress={signOut} />
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.field}>
                <ThemedText type="smallBold" nativeID="email-label">
                  E-Mail
                </ThemedText>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="username"
                  accessibilityLabelledBy="email-label"
                  placeholder="name@werkstatt.de"
                  placeholderTextColor={theme.textSecondary}
                  style={inputStyle}
                />
              </View>
              <View style={styles.field}>
                <ThemedText type="smallBold" nativeID="password-label">
                  Passwort
                </ThemedText>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  textContentType="password"
                  accessibilityLabelledBy="password-label"
                  onSubmitEditing={handleSubmit}
                  returnKeyType="go"
                  style={inputStyle}
                />
              </View>

              {error && (
                <ThemedText themeColor="destructive" accessibilityLiveRegion="polite">
                  {error}
                </ThemedText>
              )}

              <Button
                title="Anmelden"
                loading={submitting}
                disabled={!email.trim() || !password}
                onPress={handleSubmit}
              />
            </View>

            <ThemedText type="small" themeColor="textSecondary" style={styles.footnote}>
              Demo-Zugänge (Meister und Mechaniker) stehen im README.
            </ThemedText>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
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
  },
  content: {
    paddingTop: Spacing.six,
    paddingBottom: Spacing.five,
  },
  heading: {
    marginBottom: Spacing.one,
  },
  subheading: {
    marginBottom: Spacing.four,
  },
  notice: {
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    minHeight: MinTouchTarget,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  footnote: {
    marginTop: Spacing.five,
    textAlign: 'center',
  },
});
