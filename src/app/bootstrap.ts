import {
  createContext,
  createElement,
  useContext,
  type PropsWithChildren,
} from 'react';

import { readPublicEnv, type PublicEnv } from '../lib/env';
import { logger } from '../lib/logger';

export type BootstrapState = {
  status: 'ready';
  env: PublicEnv;
};

export function bootstrapApp(): BootstrapState {
  const env = readPublicEnv();
  env.warnings.forEach((warning) => logger.warn(warning));

  return {
    status: 'ready',
    env,
  };
}

export const BootstrapContext = createContext<BootstrapState | undefined>(
  undefined,
);

export function BootstrapProvider({
  value,
  children,
}: PropsWithChildren<{ value: BootstrapState }>) {
  return createElement(
    BootstrapContext.Provider,
    { value },
    children,
  );
}

export function useBootstrap(): BootstrapState {
  const bootstrap = useContext(BootstrapContext);

  if (!bootstrap) {
    throw new Error('useBootstrap must be used within BootstrapProvider');
  }

  return bootstrap;
}
