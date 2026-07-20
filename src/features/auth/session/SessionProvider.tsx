import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import type { SignInInput, SignUpInput, UserRole } from '../../../domain';
import { useServiceContext } from '../../../services/ServiceProvider';

export type AppRole = UserRole;
export type AppSession = { userId: string; role: AppRole };
export type SessionState = { status: 'restoring' } | { status: 'anonymous' } | { status: 'authenticated'; session: AppSession };

type SessionContextValue = {
  state: SessionState;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  switchMockRole: (role: AppRole) => void;
};

const SessionContext = createContext<SessionContextValue | undefined>(undefined);
const toState = (session: AppSession | null): SessionState => session ? { status: 'authenticated', session } : { status: 'anonymous' };

export function SessionProvider({ children }: PropsWithChildren) {
  const { mode, services } = useServiceContext();
  const [state, setState] = useState<SessionState>({ status: 'restoring' });

  useEffect(() => {
    let mounted = true;
    void services.auth.getSession().then((session) => { if (mounted) setState(toState(session)); }).catch(() => { if (mounted) setState({ status: 'anonymous' }); });
    const unsubscribe = services.auth.subscribe((session) => { if (mounted) setState(toState(session)); });
    return () => { mounted = false; unsubscribe(); };
  }, [services]);

  const value = useMemo<SessionContextValue>(() => ({
    state,
    signIn: async (input) => setState(toState(await services.auth.signIn(input))),
    signUp: async (input) => setState(toState(await services.auth.signUp(input))),
    signOut: async () => { await services.auth.signOut(); setState({ status: 'anonymous' }); },
    switchMockRole: (role) => { if (mode === 'mock') setState({ status: 'authenticated', session: { userId: `mock-${role}`, role } }); },
  }), [mode, services, state]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used within SessionProvider');
  return session;
}
