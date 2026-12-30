# Mobile Build & Run Instructions

This guide provides step-by-step instructions for running, testing, and building the TravelDesk mobile application for Android, iOS, and Web.

The mobile project is built using **React Native**, **Expo SDK 57**, and TypeScript, structured as a workspace package (`@traveldesk/mobile` inside `apps/mobile`).

---

## 📋 Prerequisites

Ensure the following tools are installed on your machine:

1. **Node.js**: `v20.x` or later (LTS recommended)
2. **Package Manager**: `npm` (v10+)
3. **Expo CLI & EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```
4. **Android Development** (for local Android build):
   - Android Studio (latest)
   - Android SDK (API 34 / 35) & Build-Tools
   - Java Development Kit (JDK 17)
   - Set up `ANDROID_HOME` or create `local.properties`:
     Add to your shell profile (`~/.zshrc` or `~/.bashrc`):
     ```bash
     export ANDROID_HOME=$HOME/Library/Android/sdk
     export PATH=$PATH:$ANDROID_HOME/emulator
     export PATH=$PATH:$ANDROID_HOME/platform-tools
     ```
     Or ensure `apps/mobile/android/local.properties` specifies:
     ```properties
     sdk.dir=/Users/<username>/Library/Android/sdk
     ```
5. **iOS Development** (macOS only):
   - Xcode (latest) & Command Line Tools
   - CocoaPods (`sudo gem install cocoapods`)

---

## ⚙️ Initial Setup & Environment Configuration

1. **Install Dependencies**:
   From repository root (`traveldesk-web`):
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   In `apps/mobile/` (or copy from `.env.example`):
   ```bash
   cd apps/mobile
   cp .env.example .env
   ```
   Update `apps/mobile/.env` with your backend server URL:
   ```env
   # Local testing via emulator / web:
   EXPO_PUBLIC_API_URL=http://localhost:8080/api

   # For physical Android / iOS devices, use your machine's local LAN IP:
   # EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:8080/api
   EXPO_PUBLIC_APP_ENV=development
   ```

---

## 🏃 Running in Development Mode

Run commands from the repository root (`traveldesk-web`):

### 1. Start Metro Bundler
```bash
npm start
# or
npm run start --workspace=@traveldesk/mobile
```
Press:
- `a` to open Android Emulator / connected device
- `i` to open iOS Simulator
- `w` to open in browser (Web mode)
- `r` to reload the app

### 2. Run Directly on Platform
```bash
# Android
npm run android

# iOS (macOS only)
npm run ios

# Web
npm run web
```

---

## 🧪 Type Checking & Code Quality

Before building, verify TypeScript types:
```bash
npm run check
# or in apps/mobile:
cd apps/mobile && npm run check
```

---

## 📦 Building Standalone Mobile Apps

You can build the app using **EAS Build** (cloud/remote or local) or using **local native toolchains (Gradle/Xcode)**.

### Option A: Using EAS Build (Recommended)

Make sure you are logged into EAS:
```bash
eas login
```

#### 1. Android APK (Testing / Preview)
Builds an installable standalone `.apk` directly without needing Google Play:
```bash
cd apps/mobile
eas build -p android --profile preview
```
Or use the npm script:
```bash
npm --prefix apps/mobile run build:apk
```

#### 2. Android App Bundle (AAB for Google Play Store)
```bash
cd apps/mobile
eas build -p android --profile production
```

#### 3. iOS IPA (Ad Hoc / TestFlight / App Store)
```bash
# Internal / Simulator build
cd apps/mobile
eas build -p ios --profile preview

# Production App Store build
cd apps/mobile
eas build -p ios --profile production
```

#### 4. Local EAS Build (Without Expo Cloud Queue)
If you have local Android/iOS build tools installed:
```bash
cd apps/mobile
eas build -p android --profile preview --local
```

---

### Option B: Local Native Build (Prebuild / Gradle)

The native Android project is located at `apps/mobile/android`.

#### Generate Native Projects (if needed):
```bash
cd apps/mobile
npx expo prebuild
```

#### Build Android APK locally with Gradle:
```bash
cd apps/mobile/android

# Debug APK:
./gradlew assembleDebug
# Output: apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk

# Release APK:
./gradlew assembleRelease
# Output: apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

---

## 🌐 Web Export / Production Build

To export the web bundle:
```bash
npm run build:web
# Bundle output will be in apps/mobile/dist/
```

---

## 🛠️ Common Troubleshooting

- **SDK location not found (`Failed to apply plugin 'com.facebook.react.rootproject'`)**:
  Create or update `apps/mobile/android/local.properties`:
  ```properties
  sdk.dir=/Users/<username>/Library/Android/sdk
  ```
  On macOS, Android SDK is installed by default at `$HOME/Library/Android/sdk`.
- **Network connection / API error on physical device**:
  Ensure `EXPO_PUBLIC_API_URL` points to your machine's LAN IP (e.g., `http://192.168.x.x:8080/api`) rather than `localhost`.
- **Clean Gradle Cache**:
  ```bash
  cd apps/mobile/android
  ./gradlew clean
  ```
- **Reset Metro Cache**:
  ```bash
  npx expo start -c
  ```
