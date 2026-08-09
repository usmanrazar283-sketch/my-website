import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // GitHub Pages ke liye
  base: '/my-website/',

  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },

  preview: {
    host: '127.0.0.1',
    port: 5173,
  },

  optimizeDeps: {
    include: [
      'firebase/app',
      'firebase/auth',
    ],
  },
}); 
base: '/my-website/',