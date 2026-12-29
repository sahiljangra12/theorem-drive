import { defineConfig } from 'vitest/config'; export default defineConfig({ test: { include: ['scripts/reproduce/*.test.ts'], testTimeout: 300000 } });
