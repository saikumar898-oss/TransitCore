import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'edu.aitam.transitcore',
  appName: 'TransitCore',
  webDir: 'dist',
  server: { androidScheme: 'https' },
};

export default config;
