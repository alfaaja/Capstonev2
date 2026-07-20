import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  ForgotPasswordScreen,
  LoginScreen,
  RegisterScreen,
} from '../features/auth/screens/AuthScreens';
import { fontFamilies } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';
import type { AuthStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const { colors } = useAppTheme();

  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerStyle: { backgroundColor: colors.brandSurface },
        headerTintColor: colors.onBrand,
        headerTitleStyle: { fontFamily: fontFamilies.semibold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <AuthStack.Screen
        component={LoginScreen}
        name="Login"
        options={{ title: 'Masuk' }}
      />
      <AuthStack.Screen
        component={RegisterScreen}
        name="Register"
        options={{ title: 'Daftar akun' }}
      />
      <AuthStack.Screen
        component={ForgotPasswordScreen}
        name="ForgotPassword"
        options={{ title: 'Lupa kata sandi' }}
      />
    </AuthStack.Navigator>
  );
}
