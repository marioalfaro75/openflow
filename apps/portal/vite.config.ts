import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@openflow/ui': path.resolve(__dirname, '../../libs/ui/src'),
      '@openflow/api-client': path.resolve(__dirname, '../../libs/api-client/src'),
      '@openflow/types': path.resolve(__dirname, '../../libs/shared/types/src'),
      '@openflow/constants': path.resolve(__dirname, '../../libs/shared/constants/src'),
    },
  },
  server: {
    port: 4201,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
