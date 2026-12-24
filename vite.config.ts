import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Relative base: the build runs from any folder or static host.
export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
})
