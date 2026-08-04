import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  // Why the proxy exists:
  // In dev the app is served by Vite on :5173 and the Express API runs on :3000.
  // Those are different origins, so a direct browser fetch would be a cross-origin
  // request and would need CORS. Instead, the frontend fetches the *relative* path
  // `/api/...`, which hits Vite, and Vite forwards it server-side to the API. As far
  // as the browser is concerned everything is same-origin, so CORS never enters the
  // picture during local development.
  //
  // In production there is no Vite server: the built files are static, and the app
  // talks to the deployed API directly via VITE_API_URL (see src/api.js). That IS
  // cross-origin, which is why the backend sets CORS headers.
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // No rewrite: the API already serves its routes under /api,
        // so /api/products here maps to /api/products there.
      },
    },
  },
});
