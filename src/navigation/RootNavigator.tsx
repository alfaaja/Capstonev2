import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
  type NavigationState,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useSession } from '../features/auth/session/SessionProvider';
import { BootstrapScreen } from '../features/shared/screens/BootstrapScreen';
import { useAppTheme } from '../theme/useAppTheme';
import { AdminStackNavigator } from './AdminStackNavigator';
import { CustomerStackNavigator } from './CustomerStackNavigator';
import { selectRootFlow } from './rootFlow';
import { appLinking } from './notificationLinking';
import { useServiceContext } from '../services/ServiceProvider';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { colors, isDark } = useAppTheme();
  const { state } = useSession();
  const { services } = useServiceContext();
  const flow = selectRootFlow(state);
  const baseTheme = isDark ? NavigationDarkTheme : NavigationDefaultTheme;
  const navigationTheme: NavigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      border: colors.border,
      card: colors.surface,
      notification: colors.accent,
      primary: colors.primary,
      text: colors.text,
    },
  };

  const logNavigationState = (navigationState?: NavigationState) => {
    let route = navigationState?.routes[navigationState.index] as { name: string; state?: NavigationState } | undefined;
    while (route?.state) route = route.state.routes[route.state.index ?? 0] as { name: string; state?: NavigationState };
    if (route) void services.analytics.logScreen(route.name);
  };

  return (
    <NavigationContainer linking={appLinking} theme={navigationTheme} onReady={() => void services.analytics.logScreen(flow)} onStateChange={logNavigationState}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {flow === 'Bootstrap' ? (
          <RootStack.Screen
            component={BootstrapScreen}
            name="Bootstrap"
          />
        ) : flow === 'Customer' ? (
          <RootStack.Screen component={CustomerStackNavigator} name="Customer" />
        ) : (
          <RootStack.Screen component={AdminStackNavigator} name="Admin" />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
