import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Backend Spring Boot (chat-reat-backend). En desarrollo Vite reenvía la API REST y el
// WebSocket, así el frontend usa rutas relativas y no hay URLs fijas ni CORS.
const BACKEND_URL = 'http://localhost:8080'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': BACKEND_URL,
      '/ws': { target: BACKEND_URL, ws: true },
    },
  },
})
