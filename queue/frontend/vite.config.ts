import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:4000';

const server_options = {
  host: '0.0.0.0',
  port: 6012,
  allowedHosts: true as const,
  proxy: { '/api': { target: API_TARGET, changeOrigin: false } },
};

export default defineConfig({
  plugins: [react()],
  server: server_options,
  preview: { ...server_options, port: 6012 },
});
