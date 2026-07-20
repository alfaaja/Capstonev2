import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type PropsWithChildren } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  BootstrapProvider,
  type BootstrapState,
} from './bootstrap';
import { queryClient } from '../lib/queryClient';
import { SessionProvider, useSession } from '../features/auth/session/SessionProvider';
import { ThemeProvider } from '../theme/ThemeProvider';
import { ServiceProvider, useServices } from '../services/ServiceProvider';
import { CrashReporterBoundary } from '../services/native/CrashReporterBoundary';

function NativeServicesBootstrap() {
  const services = useServices();

  useEffect(() => {
    void services.pushNotifications.configure();
  }, [services]);

  return null;
}

function SessionObservability() {
  const services = useServices();
  const { state } = useSession();

  useEffect(() => {
    const userId = state.status === 'authenticated' ? state.session.userId : null;
    void services.crashReporter.setUserId(userId);
  }, [services, state]);

  return null;
}

function CrashReporterProvider({ children }: PropsWithChildren) {
  const { crashReporter } = useServices();

  return <CrashReporterBoundary reporter={crashReporter}>{children}</CrashReporterBoundary>;
}

export function AppProviders({
  bootstrap,
  children,
}: PropsWithChildren<{ bootstrap: BootstrapState }>) {
  return (
    <BootstrapProvider value={bootstrap}>
      <ServiceProvider env={bootstrap.env}>
        <NativeServicesBootstrap />
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <SessionProvider>
                <SessionObservability />
                <CrashReporterProvider>{children}</CrashReporterProvider>
              </SessionProvider>
            </ThemeProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </ServiceProvider>
    </BootstrapProvider>
  );
}
