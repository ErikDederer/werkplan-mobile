import { useEffect } from 'react';
import { router } from 'expo-router';

import { useRole } from '@/state/role-context';
import type { AppRole } from '@/types';

/** Redirects to the role picker if no role (or the wrong kind) is set —
 * guards direct deep links into a role's tab group. */
export function useRequireRole<K extends AppRole['kind']>(kind: K) {
  const { role, isLoading } = useRole();

  useEffect(() => {
    if (isLoading) return;
    if (!role || role.kind !== kind) {
      router.replace('/');
    }
  }, [isLoading, role, kind]);

  return role && role.kind === kind ? (role as Extract<AppRole, { kind: K }>) : null;
}
