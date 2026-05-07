# APK Conversion Guide for CryptoDash

Since CryptoDash is built as a Progressive Web App (PWA), you can easily convert it into an Android APK using several methods.

## Method 1: Capacitor (Recommended)
Capacitor is the modern successor to Cordova and allows you to wrap your web app into a native container.

1. **Build the web app:**
   ```bash
   npm run build
   ```

2. **Install Capacitor:**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   ```

3. **Initialize Capacitor:**
   ```bash
   npx cap init
   ```
   - App Name: `CryptoDash`
   - App ID: `com.cryptodash.app`
   - Web Directory: `dist`

4. **Add Android platform:**
   ```bash
   npx cap add android
   ```

5. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```

6. **Build APK:**
   In Android Studio, go to `Build > Build Bundle(s) / APK(s) > Build APK(s)`.

## Method 2: PWA TWA (Bubblewrap)
Trusted Web Activity (TWA) is a way to open your PWA in Android without a browser UI.

1. **Install Bubblewrap CLI:**
   ```bash
   npm install -g @bubblewrap/cli
   ```

2. **Initialize from Manifest:**
   ```bash
   bubblewrap init --manifest=https://your-app-url.com/manifest.json
   ```

3. **Build the APK:**
   ```bash
   bubblewrap build
   ```

## Method 3: Cloud Wrap (PWA2APK)
Services like `pwa2apk.com` or `pwabuilder.com` allow you to upload your URL and generate an APK/AAB file automatically.

### Requirements for a good APK experience:
- High-quality icons (192px and 512px).
- Valid `manifest.json`.
- SSL (HTTPS) enabled (Default in AI Studio).
- Responsive "Mobile-First" design (Already implemented).
