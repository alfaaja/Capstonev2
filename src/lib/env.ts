export type AppEnvironment = 'development' | 'staging' | 'production';

export type PublicEnv = {
  appEnv: AppEnvironment;
  apiBaseUrl?: string;
  supabaseUrl?: string;
  supabasePublishableKey?: string;
  enableMocks: boolean;
  warnings: readonly string[];
};

const APP_ENVIRONMENTS: readonly AppEnvironment[] = [
  'development',
  'staging',
  'production',
];

function optionalValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function isHttpUrl(value: string | undefined): boolean {
  return value === undefined || /^https?:\/\/\S+$/i.test(value);
}

export function readPublicEnv(): PublicEnv {
  const warnings: string[] = [];
  const rawAppEnv = optionalValue(process.env.EXPO_PUBLIC_APP_ENV);
  const appEnv = APP_ENVIRONMENTS.includes(rawAppEnv as AppEnvironment)
    ? (rawAppEnv as AppEnvironment)
    : 'development';

  if (rawAppEnv && appEnv !== rawAppEnv) {
    warnings.push('EXPO_PUBLIC_APP_ENV tidak dikenali; menggunakan development.');
  }

  const apiBaseUrl = optionalValue(process.env.EXPO_PUBLIC_API_BASE_URL);
  const supabaseUrl = optionalValue(process.env.EXPO_PUBLIC_SUPABASE_URL);
  const supabasePublishableKey = optionalValue(
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  if (!isHttpUrl(apiBaseUrl)) {
    warnings.push('EXPO_PUBLIC_API_BASE_URL harus menggunakan URL http/https.');
  }

  if (!isHttpUrl(supabaseUrl)) {
    warnings.push('EXPO_PUBLIC_SUPABASE_URL harus menggunakan URL http/https.');
  }

  const rawEnableMocks = optionalValue(process.env.EXPO_PUBLIC_ENABLE_MOCKS);
  let enableMocks = true;

  if (rawEnableMocks === 'false') {
    enableMocks = false;
  } else if (rawEnableMocks && rawEnableMocks !== 'true') {
    warnings.push('EXPO_PUBLIC_ENABLE_MOCKS harus bernilai true atau false.');
  }

  if (!enableMocks && (!supabaseUrl || !supabasePublishableKey)) {
    warnings.push(
      'Mode non-mock memerlukan EXPO_PUBLIC_SUPABASE_URL dan publishable key.',
    );
  }

  return Object.freeze({
    appEnv,
    apiBaseUrl,
    supabaseUrl,
    supabasePublishableKey,
    enableMocks,
    warnings: Object.freeze(warnings),
  });
}
