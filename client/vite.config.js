import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API = 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  // In development, forward API calls and photos to the Express server.
  server: { proxy: { '/api': API, '/uploads': API } },
});
