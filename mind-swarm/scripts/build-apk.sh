#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Mind Swarm — ID · one-command offline APK builder (macOS / Linux)
#
# Run this ON YOUR OWN MACHINE. It will:
#   1. check Java (JDK 17+)
#   2. auto-install a local Android SDK (no Android Studio needed) if you don't
#      already have one
#   3. build the fully-offline web bundle
#   4. assemble the debug APK
#   5. copy it to ~/Downloads/MindSwarmID-debug.apk
#
# Usage:
#   cd mind-swarm/frontend          # (the app folder)
#   bash ../scripts/build-apk.sh
#
# The resulting APK runs 100% offline on-device — no cloud, no server.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

# Resolve paths: this script lives in mind-swarm/scripts/, the app is mind-swarm/frontend.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/../frontend" && pwd)"
DOWNLOADS="${HOME}/Downloads"
OUT_NAME="MindSwarmID-debug.apk"

say()  { printf '\033[1;34m▶ %s\033[0m\n' "$*"; }
ok()   { printf '\033[1;32m✓ %s\033[0m\n' "$*"; }
die()  { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ── 1. Java ──────────────────────────────────────────────────────────────────
command -v java >/dev/null 2>&1 || die "Java not found. Install a JDK 17+ (e.g. 'brew install temurin' on macOS, or 'sudo apt install openjdk-17-jdk' on Linux) and re-run."
JV="$(java -version 2>&1 | head -1 | sed -E 's/.*version "([0-9]+).*/\1/')"
[ "${JV:-0}" -ge 17 ] 2>/dev/null || die "Java $JV found; JDK 17+ required."
ok "Java $JV"

# ── 2. Android SDK (auto-install if absent) ──────────────────────────────────
SDK_DIR="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK_DIR" ] || [ ! -d "$SDK_DIR/platforms" ]; then
    SDK_DIR="${HOME}/.mindswarm-android-sdk"
    say "No Android SDK detected — installing a local one at $SDK_DIR (first run only)…"
    mkdir -p "$SDK_DIR/cmdline-tools"

    case "$(uname -s)" in
        Darwin) CT_ZIP="commandlinetools-mac-11076708_latest.zip" ;;
        Linux)  CT_ZIP="commandlinetools-linux-11076708_latest.zip" ;;
        *)      die "Unsupported OS '$(uname -s)'. Use Android Studio per BUILD_APK.md (e.g. Windows)." ;;
    esac

    if [ ! -d "$SDK_DIR/cmdline-tools/latest" ]; then
        TMP="$(mktemp -d)"
        say "Downloading Android command-line tools…"
        curl -fsSL -o "$TMP/ct.zip" "https://dl.google.com/android/repository/${CT_ZIP}" \
            || die "Could not download the Android tools. Check your internet connection."
        unzip -q "$TMP/ct.zip" -d "$TMP"
        mv "$TMP/cmdline-tools" "$SDK_DIR/cmdline-tools/latest"
        rm -rf "$TMP"
    fi

    export ANDROID_HOME="$SDK_DIR"
    export ANDROID_SDK_ROOT="$SDK_DIR"
    SDKMANAGER="$SDK_DIR/cmdline-tools/latest/bin/sdkmanager"

    say "Accepting licenses & installing SDK packages (platform-tools, android-34, build-tools 34)…"
    yes | "$SDKMANAGER" --sdk_root="$SDK_DIR" --licenses >/dev/null
    "$SDKMANAGER" --sdk_root="$SDK_DIR" "platform-tools" "platforms;android-34" "build-tools;34.0.0" >/dev/null
else
    export ANDROID_HOME="$SDK_DIR"
    export ANDROID_SDK_ROOT="$SDK_DIR"
fi
ok "Android SDK ready at $ANDROID_HOME"

# ── 3. Build the offline web bundle ──────────────────────────────────────────
cd "$APP_DIR"
[ -d node_modules ] || { say "Installing npm dependencies…"; npm install; }
say "Building offline web bundle…"
npm run build
ok "Web bundle built"

# ── 4. Sync Capacitor + assemble the APK ─────────────────────────────────────
[ -d android ] || { say "Adding Android platform…"; npx cap add android; }
say "Syncing web assets into the Android project…"
npx cap sync android
printf "sdk.dir=%s\n" "$ANDROID_HOME" > android/local.properties

say "Assembling the debug APK (first run downloads Gradle + AndroidX — needs internet)…"
( cd android && chmod +x ./gradlew && ./gradlew assembleDebug --no-daemon )

APK="$APP_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
[ -f "$APK" ] || die "Build finished but APK not found at $APK"

# ── 5. Copy to ~/Downloads ───────────────────────────────────────────────────
mkdir -p "$DOWNLOADS"
cp "$APK" "$DOWNLOADS/$OUT_NAME"
ok "APK ready → $DOWNLOADS/$OUT_NAME"
echo
echo "Next: copy $OUT_NAME to your Android phone and open it. You may need to enable"
echo "'Install unknown apps' for your file manager. The app runs fully offline."
