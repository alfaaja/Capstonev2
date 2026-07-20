const fs = require('node:fs');
const path = require('node:path');

const hasAndroidFirebaseConfig = fs.existsSync(path.join(__dirname, 'google-services.json'));
const hasIosFirebaseConfig = fs.existsSync(path.join(__dirname, 'GoogleService-Info.plist'));
const enableNativeFirebase = process.env.EXPO_FIREBASE_NATIVE === 'true' && hasAndroidFirebaseConfig && hasIosFirebaseConfig;
const easProjectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;

module.exports = ({ config }) => {
  const plugins = [...(config.plugins || [])];
  if (enableNativeFirebase) {
    plugins.push('@react-native-firebase/app', '@react-native-firebase/analytics', '@react-native-firebase/crashlytics');
  }

  return {
    ...config,
    plugins,
    android: {
      ...config.android,
      ...(hasAndroidFirebaseConfig ? { googleServicesFile: './google-services.json' } : {}),
    },
    ios: {
      ...config.ios,
      ...(hasIosFirebaseConfig ? { googleServicesFile: './GoogleService-Info.plist' } : {}),
    },
    extra: {
      ...config.extra,
      firebaseNativeConfigured: enableNativeFirebase,
      ...(easProjectId ? { eas: { ...(config.extra && config.extra.eas), projectId: easProjectId } } : {}),
    },
  };
};
