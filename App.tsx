import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProviders } from './src/app/AppProviders';
import { bootstrapApp } from './src/app/bootstrap';
import { logger } from './src/lib/logger';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppFonts } from './src/theme/useAppFonts';
import { useAppTheme } from './src/theme/useAppTheme';

const bootstrapState = bootstrapApp();

function AppContent() {
  const { statusBarStyle } = useAppTheme();

  return (
    <>
      <RootNavigator />
      <StatusBar style={statusBarStyle} />
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useAppFonts();

  useEffect(() => {
    if (fontError) {
      logger.error('Plus Jakarta Sans gagal dimuat.', { fontError });
    }

    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppProviders bootstrap={bootstrapState}>
      <AppContent />
    </AppProviders>
  );
}
