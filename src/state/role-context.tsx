import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import type { AppRole } from '@/types';

const STORAGE_KEY = 'werkplan.role';

type RoleContextValue = {
  role: AppRole | null;
  /** False until AsyncStorage has been read once. */
  isLoading: boolean;
  setRole: (role: AppRole) => Promise<void>;
  clearRole: () => Promise<void>;
};

const RoleContext = createContext<RoleContextValue>({
  role: null,
  isLoading: true,
  setRole: async () => {},
  clearRole: async () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setRoleState(JSON.parse(raw));
      })
      .finally(() => setIsLoading(false));
  }, []);

  const setRole = useCallback(async (next: AppRole) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setRoleState(next);
  }, []);

  const clearRole = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setRoleState(null);
  }, []);

  return (
    <RoleContext.Provider value={{ role, isLoading, setRole, clearRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
