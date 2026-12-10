'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchCustomerSession,
  loginCustomer,
  logoutCustomer,
  type CustomerSession,
} from '@/lib/customer-auth';

type CustomerAuthValue = {
  session: CustomerSession | null;
  loading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setSession: (session: CustomerSession | null) => void;
};

const CustomerAuthContext = createContext<CustomerAuthValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setSession(await fetchCustomerSession());
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    await loginCustomer(email, password);
    await refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await logoutCustomer();
    setSession(null);
  }, []);

  const value = useMemo<CustomerAuthValue>(
    () => ({
      session,
      loading,
      isAuthenticated: !!session?.user?.emailVerified,
      refresh,
      login,
      logout,
      setSession,
    }),
    [session, loading, refresh, login, logout],
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error('useCustomerAuth debe usarse dentro de CustomerAuthProvider');
  }
  return ctx;
}
