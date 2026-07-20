# JA Bordir Mobile

Aplikasi React Native untuk Expo SDK 57. UI memakai React Navigation, TanStack Query, Zustand, React Hook Form/Zod, dan primitive React Native. Source Figma web di root repository bersifat referensi read-only.

## Prasyarat

- Node.js 22.13 atau lebih baru (CI saat ini memakai Node 24).
- npm.
- Android Studio/SDK atau Xcode untuk build lokal native.
- Expo account dan EAS CLI hanya bila membuat development build cloud.

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npx expo install --check
npx expo-doctor
```

Mode default aman untuk UI/demo adalah mock:

```dotenv
EXPO_PUBLIC_ENABLE_MOCKS=true
```

`EXPO_PUBLIC_*` dapat dibaca dari bundle. Jangan pernah menaruh service role key Supabase, private key Firebase, password database, atau secret backend di file env aplikasi.

## Menjalankan aplikasi

```bash
npm start
npm run android
npm run ios
npm run web
```

`npm start` dapat dipakai untuk Expo Go pada fitur yang didukung. Untuk native Firebase atau remote push, gunakan development build:

```bash
npm run prebuild:dev
npm run build:development
npm run start:dev-client
```

Sebelum development build Firebase, backend/mobile owner harus menyediakan EAS project, `google-services.json`, `GoogleService-Info.plist`, dan FCM credentials melalui EAS. Set `EXPO_FIREBASE_NATIVE=true` hanya pada environment build yang memuat kedua file tersebut.

## Pemeriksaan

```bash
npm test
npm run lint
npm run typecheck
npm run check:deps
npm run doctor
```

Test mencakup validasi upload, Zustand cart, mock checkout/payment/status, query key, serta reset flow role/logout. Perangkat Android/iOS tetap diperlukan untuk QA keyboard, safe area, hardware back, deep link, dan push notification.

## Arsitektur dan batas backend

- Screen hanya memakai query/hooks atau service contracts; screen tidak mengimpor Supabase/Firebase langsung.
- Supabase adalah authority untuk auth, data, storage, dan realtime.
- Firebase hanya untuk FCM melalui Expo Notifications, Analytics, dan Crashlytics; bukan database kedua.
- Role UI hanya pengalaman navigasi. Otorisasi admin wajib melalui backend/RLS.
- Kontrak backend yang perlu disetujui ada di [backend handoff](../docs/codex/14_BACKEND_HANDOFF.md).

## Status native services

App aman boot dalam Expo Go/fallback mock. Remote push, delivery FCM, Firebase Analytics DebugView, dan Crashlytics console tidak boleh dianggap tervalidasi sampai development build yang memuat credential diuji pada perangkat/emulator yang mendukung.
