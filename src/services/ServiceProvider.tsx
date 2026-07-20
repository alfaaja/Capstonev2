import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';

import type { PublicEnv } from '../lib/env';
import { createRuntimeServices, type BackendMode } from './runtime';
import type { AppServices } from './types';

type ServiceContextValue = { mode: BackendMode; services: AppServices };
const ServiceContext = createContext<ServiceContextValue | undefined>(undefined);

export function ServiceProvider({ children, env }: PropsWithChildren<{ env: PublicEnv }>) {
  const value = useMemo(() => createRuntimeServices(env), [env]);
  return <ServiceContext.Provider value={value}>{children}</ServiceContext.Provider>;
}

export function useServiceContext(): ServiceContextValue {
  const value = useContext(ServiceContext);
  if (!value) throw new Error('useServiceContext harus digunakan di dalam ServiceProvider.');
  return value;
}

export function useServices(): AppServices {
  return useServiceContext().services;
}
