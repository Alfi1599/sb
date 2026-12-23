import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],

  input: {
    main: resolve(projectRoot, 'index.html'),
    admin: resolve(projectRoot, 'admin.html'),
  },

  server: {
    port: 5173,
    strictPort: true
  }
});
