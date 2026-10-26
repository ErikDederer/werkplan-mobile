import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import type { AppRole } from '@/types';

type RoleContextValue = {
  role: AppRole | null;
  session: Session | null;
  /** True until the stored session (and its membership) has been checked once. */
  isLoading: boolean;
  /** Set when the login is valid but the account has no workshop membership. */
  membershipError: string | null;
  /** Resolves to an error message, or null on success. */
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const RoleContext = createContext<RoleContextValue>({
  role: null,
  session: null,
  isLoading: true,
  membershipError: null,
  signIn: async () => null,
  signOut: async () => {},
});

/**
 * Reads the signed-in user's workshop membership. RLS lets a member see
 * their own membership row and their workshop's mechanics, nothing else.
 */
async function loadRole(session: Session): Promise<AppRole | null> {
  const { data: membership, error } = await supabase
    .from('workshop_members')
    .select('workshop_id, role, mechanic_id')
    .eq('user_id', session.user.id)
    .order('created_at')
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!membership) return null;

  const email = session.user.email ?? '';
  if (membership.role !== 'mechanic') {
    return { kind: 'meister', workshopId: membership.workshop_id, email };
  }
  if (!membership.mechanic_id) return null;

  const { data: mechanic, error: mechanicError } = await supabase
    .from('mechanics')
    .select('id, name, initials, color_hex, daily_capacity_hours')
    .eq('id', membership.mechanic_id)
    .single();
  if (mechanicError) throw mechanicError;
  return {
    kind: 'mechanic',
    workshopId: membership.workshop_id,
    email,
    mechanicId: mechanic.id,
    name: mechanic.name,
    initials: mechanic.initials,
    colorHex: mechanic.color_hex,
    dailyCapacityHours: Number(mechanic.daily_capacity_hours),
  };
}

const NO_MEMBERSHIP =
  'Ihr Konto ist keiner Werkstatt zugeordnet. Bitte wenden Sie sich an Ihren Meister.';

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [membershipError, setMembershipError] = useState<string | null>(null);

  const applySession = useCallback(async (next: Session | null) => {
    setSession(next);
    if (!next) {
      setRole(null);
      return;
    }
    try {
      const resolved = await loadRole(next);
      setRole(resolved);
      setMembershipError(resolved ? null : NO_MEMBERSHIP);
    } catch {
      setRole(null);
      setMembershipError('Ihre Werkstattdaten konnten nicht geladen werden. Bitte prüfen Sie die Verbindung.');
    }
  }, []);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => applySession(data.session))
      .finally(() => setIsLoading(false));

    const { data: subscription } = supabase.auth.onAuthStateChange((event, next) => {
      // Token refreshes keep the same user; only re-resolve on sign-in/out.
      // Deferred: awaiting other supabase calls inside this callback can
      // deadlock the auth client (documented supabase-js caveat).
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') setTimeout(() => applySession(next), 0);
      else setSession(next);
    });
    return () => subscription.subscription.unsubscribe();
  }, [applySession]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? 'Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.' : null;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setMembershipError(null);
  }, []);

  return (
    <RoleContext.Provider value={{ role, session, isLoading, membershipError, signIn, signOut }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
