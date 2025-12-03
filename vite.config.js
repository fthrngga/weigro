import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,      // Paksa jalan di port 5173
    strictPort: true, // Jangan ganti port lain jika 5173 sibuk
    host: true       // Agar bisa diakses network lokal (kadang membantu di Windows)
  }
})