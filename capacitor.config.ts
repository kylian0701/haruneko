import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.haruneko.app',
    appName: 'HaruNeko',
    webDir: 'web/build',
    android: {
        allowMixedContent: true,
        captureInput: true,
    },
};

export default config;
