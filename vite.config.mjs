
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const root = process.cwd();

export default defineConfig({
  publicDir: 'public',

  build: {
    outDir: 'dist',
    emptyOutDir: true,

    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        portfolio: resolve(root, 'portfolio.html'),
        about: resolve(root, 'about.html'),
        library: resolve(root, 'library.html'),
        admin: resolve(root, 'admin/index.html'),
        adminLogin: resolve(root, 'admin/login.html'),
        adminResetPassword: resolve(root, 'admin/reset-password.html'),
      },
    },
  },
});

