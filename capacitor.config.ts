import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.ceriaedu.app',
  appName: 'CeriaEdu',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFF9F0',
  },
  server: {
    androidScheme: 'https',
  },
}

export default config
