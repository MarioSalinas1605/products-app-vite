import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// No dev proxy: the app talks to the REST API directly in every environment.
// In dev the browser calls http://localhost:3000/api/... straight from :5173, which
// is a genuine cross-origin request — the backend's CORS headers (CORS_ORIGIN in
// products-backend/.env) are what make it work. Production is the same shape, just
// with VITE_API_URL pointing at the deployed API. One code path, dev and prod alike.
export default defineConfig({
  plugins: [react()],
});
