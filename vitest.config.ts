import { defineConfig } from 'vitest/config';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': rootDir,
      'react-native': resolve(rootDir, 'src/__tests__/mocks/react-native.ts'),
      'expo-secure-store': resolve(rootDir, 'src/__tests__/mocks/expo-secure-store.ts'),
      'expo-crypto': resolve(rootDir, 'src/__tests__/mocks/expo-crypto.ts'),
    },
  },
  test: {
    globals: true,
    include: ['src/**/*.test.ts'],
  },
});
