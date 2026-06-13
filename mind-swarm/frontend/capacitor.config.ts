import type { CapacitorConfig } from '@capacitor/cli';

// Fully offline app: webDir holds the built web assets that ship INSIDE the APK.
// There is no `server.url` — nothing is loaded from the network at runtime.
const config: CapacitorConfig = {
    appId: 'com.mindswarm.id',
    appName: 'Mind Swarm ID',
    webDir: 'dist',
    android: {
        allowMixedContent: false
    },
    server: {
        androidScheme: 'https' // localhost secure context → Web Crypto available
    }
};

export default config;
