import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development, the API (server/) runs on :3001 and Vite forwards to it,
// mirroring how Caddy routes /api and /uploads in production.
const apiTarget = 'http://127.0.0.1:3001'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': apiTarget,
      '/uploads': apiTarget,
    },
  },
})
