# Building the **Mind Swarm — ID** Android APK

This guide produces an installable Android APK for **Mind Swarm — ID**, a
**fully offline, on-device** app. The entire reasoning core and curated
knowledge base are bundled *inside* the APK and run in the WebView — **no
server, no cloud, no GitHub, and no API keys are required at runtime.**

> **The only thing the build needs the internet for** is to **fetch the Android
> toolchain and dependencies the first time** (the Android SDK, Gradle, and the
> AndroidX/Capacitor libraries from Google's Maven). Once those are cached, you
> can build offline (`--offline`). The *running* app never touches the network.

There are two paths — pick one:

- **Path A — Android Studio** (recommended if you don't live in a terminal)
- **Path B — Command line only** (no Android Studio)

---

## Prerequisites

| Tool | Minimum version | Notes |
|---|---|---|
| **Node.js** | **≥ 22** (22.6+) | The core uses native TS type-stripping; ships in `frontend/`. |
| **npm** | bundled with Node | |
| **JDK** | **≥ 17** (JDK 21 also works) | Required by the Android Gradle Plugin. |
| **Android SDK — platform** | **android-34** | API level 34. |
| **Android SDK — build-tools** | **34.0.0** | |
| **Android SDK — platform-tools** | latest | provides `adb` for sideloading. |
| **Capacitor** | **6.x** | already pinned in `frontend/package.json`. |

App identity (from `frontend/capacitor.config.ts`):

- **appId:** `com.mindswarm.id`
- **appName:** `Mind Swarm ID`
- **webDir:** `dist`

---

## Path A — Build with Android Studio (recommended)

### A1. Install Android Studio

Download and install **Android Studio** (https://developer.android.com/studio).
On first launch let it install the default **SDK Platform 34** and
**Build-Tools 34.0.0** (Settings → Languages & Frameworks → Android SDK →
*SDK Platforms* + *SDK Tools*). Android Studio bundles a compatible JDK.

### A2. Point your shell at the SDK

```bash
# Linux / macOS — typical SDK location (adjust if you chose another path)
export ANDROID_HOME="$HOME/Android/Sdk"          # macOS: ~/Library/Android/sdk
export PATH="$ANDROID_HOME/platform-tools:$PATH"
```

```powershell
# Windows (PowerShell)
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path += ";$env:ANDROID_HOME\platform-tools"
```

### A3. Build the web bundle and generate the Android project

```bash
cd frontend
npm install            # install JS deps
npm run build          # Vite builds the on-device app into dist/
npx cap add android    # one-time: create the native android/ project
npx cap sync android   # copy dist/ + plugins into the android/ project
npx cap open android   # launch Android Studio on the android/ project
```

> `npx cap add android` is only needed **once**. If `frontend/android/`
> already exists, skip it and just run `npx cap sync android`.

### A4. Build the APK in Android Studio

1. Wait for the initial **Gradle sync** to finish (first run downloads Gradle +
   AndroidX — needs internet, see Troubleshooting).
2. Menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. When the build finishes, click **locate** in the notification.

The **debug** APK lands at:

```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

### A5. Sideload onto a phone

**Option 1 — copy the file:** transfer `app-debug.apk` to the phone (USB, cloud,
email-to-self). On the phone, open it with the Files app and tap **Install**.
Android will prompt to allow **"Install unknown apps"** for whichever app is
doing the opening (Files/Chrome) — toggle it on, then install.

- Android settings path: **Settings → Apps → Special app access → Install
  unknown apps →** *(pick the app)* **→ Allow from this source**.

**Option 2 — adb over USB:** enable **Developer options → USB debugging** on the
phone, then:

```bash
adb install -r frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

The app appears as **Mind Swarm ID** and runs entirely offline.

---

## Path B — Build from the command line (no Android Studio)

### B1. Install JDK 17+

```bash
# Linux (Debian/Ubuntu)
sudo apt-get install -y openjdk-17-jdk
java -version            # expect 17 or higher (21 is fine)
```

### B2. Install the Android command-line tools

1. Download **"Command line tools only"** from
   https://developer.android.com/studio#command-line-tools-only and unzip so you
   have `cmdline-tools/latest/bin/sdkmanager`.
2. Set environment variables:

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
```

3. Install the required SDK packages and accept licenses:

```bash
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
sdkmanager --licenses        # accept all (type 'y' at each prompt)
```

### B3. Tell Gradle where the SDK is

Capacitor's `npx cap add android` writes `android/local.properties` for you, but
if you ever need it manually, it must contain:

```properties
# frontend/android/local.properties
sdk.dir=/home/<you>/Android/Sdk
```

(Exporting `ANDROID_HOME` / `ANDROID_SDK_ROOT` also works.)

### B4. Build the debug APK

```bash
cd frontend
npm install
npx cap add android            # one-time, if android/ doesn't exist yet
npm run apk:debug              # build + cap sync android + ./gradlew assembleDebug
```

`apk:debug` (see `frontend/package.json`) runs:
`vite build` → `cap sync android` → `cd android && ./gradlew assembleDebug`.

Resulting APK:

```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

Install it with the same sideload steps as **A5** (`adb install -r …`).

---

## Building a **signed RELEASE** APK

A debug APK is fine for testing, but a **release** APK must be signed.

### 1. Generate a keystore (one time)

```bash
keytool -genkeypair -v \
  -keystore mindswarm-release.keystore \
  -alias mindswarm \
  -keyalg RSA -keysize 2048 -validity 10000
```

Keep this keystore and its passwords safe — you need the **same** key to ship
updates. Store the `.keystore` **outside** version control.

### 2. Configure signing

**Option A — `gradle.properties` (keeps secrets out of `build.gradle`):**

```properties
# frontend/android/gradle.properties  (do NOT commit real secrets)
MINDSWARM_STORE_FILE=/absolute/path/to/mindswarm-release.keystore
MINDSWARM_STORE_PASSWORD=********
MINDSWARM_KEY_ALIAS=mindswarm
MINDSWARM_KEY_PASSWORD=********
```

Then in `frontend/android/app/build.gradle`, inside `android { … }`:

```gradle
android {
    signingConfigs {
        release {
            storeFile file(MINDSWARM_STORE_FILE)
            storePassword MINDSWARM_STORE_PASSWORD
            keyAlias MINDSWARM_KEY_ALIAS
            keyPassword MINDSWARM_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
        }
    }
}
```

### 3. Build the release APK

```bash
cd frontend
npm run apk:release            # build + cap sync android + ./gradlew assembleRelease
```

Resulting signed APK:

```
frontend/android/app/build/outputs/apk/release/app-release.apk
```

Sideload it exactly like the debug APK. (For Play Store distribution you'd build
an `.aab` instead, but that is out of scope for an offline, side-loaded app.)

---

## Troubleshooting

**Gradle can't reach `dl.google.com` / `maven.google.com` (connection
refused/timeout).**
You are behind a **restrictive network or sandbox** that blocks Google's Maven
endpoints. The build can't download the Android Gradle Plugin / AndroidX /
Capacitor native libs. **Fix:** run the build on a machine with **normal,
unrestricted internet** — your local dev machine, an Android Studio install, or
CI with outbound access to `dl.google.com` and `maven.google.com`. This is a
*build-time* constraint only; **the app itself needs no network ever.**

**First build is slow / downloads a lot.**
The **first** build fetches the Gradle distribution plus AndroidX/Capacitor
dependencies — this requires internet. After that the Gradle cache is populated
and you can build **offline**:

```bash
cd frontend/android && ./gradlew assembleDebug --offline
```

**`SDK location not found` / `ANDROID_HOME` undefined.**
Set `ANDROID_HOME` (and/or `ANDROID_SDK_ROOT`) and ensure
`frontend/android/local.properties` has the correct `sdk.dir`. Re-run
`npx cap sync android`.

**Licenses not accepted.**
Run `sdkmanager --licenses` and accept all.

**Wrong JDK.**
Confirm `java -version` reports **17 or higher** (21 is fine). Older JDKs fail
the Android Gradle Plugin.

**`android/` folder missing.**
Run `npx cap add android` once, then `npx cap sync android`.

**Web changes not showing in the APK.**
You must `npm run build` then `npx cap sync android` (or just `npm run
apk:debug`, which does both) before rebuilding — Capacitor copies `dist/` into
the native project at sync time.

---

## Why no cloud is involved

- The reasoning engine, services, repositories, audit log, and seeded knowledge
  base are compiled into the web bundle (`dist/`) and ship inside the APK.
- State persists to **device storage** via `@capacitor/preferences`.
- There is **no `server.url`** in `capacitor.config.ts` — the WebView loads the
  bundled assets from a local `https://localhost` context.
- Result: **no server, no GitHub, no API keys at runtime.** Internet is needed
  *only the first time* to fetch the Android build toolchain and dependencies.
